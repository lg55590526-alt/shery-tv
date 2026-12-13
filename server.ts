import express from 'express';
import dns from 'node:dns/promises';
import fs from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { Readable } from 'node:stream';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function stripHtmlToParagraphs(html: string): string[] {
  if (!html) return [];
  const decodeEntities = (str: string) =>
    str
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'");

  const blocks = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .split(/\n+/)
    .map((line) => decodeEntities(line).replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  return blocks;
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

function isPrivateIp(ip: string): boolean {
  const normalized = ip.replace(/^::ffff:/, '');
  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
    return false;
  }
  const lower = normalized.toLowerCase();
  return (
    lower === '::1' ||
    lower === '::' ||
    lower.startsWith('fc') ||
    lower.startsWith('fd') ||
    lower.startsWith('fe80')
  );
}

async function validatePublicStreamUrl(rawUrl: string): Promise<URL> {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Invalid protocol');
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('Blocked host');
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error('Blocked IP');
    return parsed;
  }
  const resolved = await dns.lookup(host, { all: true });
  if (!resolved.length || resolved.some((entry) => isPrivateIp(entry.address))) {
    throw new Error('Blocked resolved IP');
  }
  return parsed;
}

async function startServer() {
  const app = express();

  app.get('/api/synaxarium', async (req, res) => {
    const rawDate = typeof req.query.date === 'string' ? req.query.date : '';
    let targetDate = new Date();
    if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
      const [y, m, d] = rawDate.split('-').map(Number);
      targetDate = new Date(y, m - 1, d);
    }

    const dd = String(targetDate.getDate()).padStart(2, '0');
    const mm = String(targetDate.getMonth() + 1).padStart(2, '0');
    const yyyy = String(targetDate.getFullYear());
    const katamerosDate = `${dd}-${mm}-${yyyy}`;
    const isoDate = `${yyyy}-${mm}-${dd}`;

    try {
      const [arResp, enResp] = await Promise.all([
        fetch(`https://api.katameros.app/readings/gregorian/${katamerosDate}?languageId=3`, {
          headers: { 'User-Agent': 'SheriTV/1.0' },
        }),
        fetch(`https://api.katameros.app/readings/gregorian/${katamerosDate}?languageId=2`, {
          headers: { 'User-Agent': 'SheriTV/1.0' },
        }),
      ]);

      if (!arResp.ok || !enResp.ok) {
        res.status(502).json({ error: 'Upstream Synaxarium unavailable' });
        return;
      }

      const [arJson, enJson] = (await Promise.all([arResp.json(), enResp.json()])) as [
        {
          copticDate?: string;
          sections?: Array<{
            id: number;
            title?: string;
            subSections?: Array<{
              id: number;
              title?: string;
              introduction?: string | null;
              readings?: Array<{
                storyId?: number;
                title?: string | null;
                html?: string | null;
                passages?: Array<{
                  bookTranslation?: string;
                  ref?: string;
                }> | null;
              }>;
            }>;
          }>;
        },
        {
          copticDate?: string;
          sections?: Array<{
            id: number;
            title?: string;
            subSections?: Array<{
              id: number;
              title?: string;
              introduction?: string | null;
              readings?: Array<{
                storyId?: number;
                title?: string | null;
                html?: string | null;
                passages?: Array<{
                  bookTranslation?: string;
                  ref?: string;
                }> | null;
              }>;
            }>;
          }>;
        }
      ];

      const extractSyn = (jsonData: typeof arJson) => {
        const liturgy = jsonData.sections?.find((s) => s.id === 3) || jsonData.sections?.[2];
        const synSub = liturgy?.subSections?.find((sub) => sub.id === 10);
        const stories = (synSub?.readings || [])
          .filter((r) => r.title || r.html)
          .map((r, idx) => ({
            id: String(r.storyId || `story-${idx}`),
            title: (r.title || '').trim(),
            paragraphs: stripHtmlToParagraphs(r.html || ''),
          }));

        const readings: Array<{ sectionTitle: string; reference: string }> = [];
        for (const sub of liturgy?.subSections || []) {
          if (sub.id === 10) continue;
          for (const rd of sub.readings || []) {
            for (const p of rd.passages || []) {
              if (p.bookTranslation && p.ref) {
                readings.push({
                  sectionTitle: sub.title || '',
                  reference: `${p.bookTranslation} ${p.ref}`,
                });
              }
            }
          }
        }
        return {
          introduction: (synSub?.introduction || '').trim(),
          stories,
          readings,
        };
      };

      const arSyn = extractSyn(arJson);
      const enSyn = extractSyn(enJson);

      res.setHeader('Cache-Control', 'public, max-age=1800');
      res.json({
        gregorianDate: isoDate,
        copticDate: arJson.copticDate || enJson.copticDate || '',
        introductionAr: arSyn.introduction,
        introductionEn: enSyn.introduction,
        storiesAr: arSyn.stories,
        storiesEn: enSyn.stories,
        readingsAr: arSyn.readings,
        readingsEn: enSyn.readings,
        source: 'live',
      });
    } catch {
      res.status(502).json({ error: 'Failed to fetch Synaxarium' });
    }
  });

  app.get('/api/embedded-assets', async (_req, res) => {
    try {
      const rootDir = process.cwd();
      const assetsMap: Record<string, string> = {};

      const publicLogosDir = isProd
        ? path.join(rootDir, 'dist', 'assets', 'aistudio')
        : path.join(rootDir, 'public', 'assets', 'aistudio');

      const srcImagesDir = isProd
        ? path.join(rootDir, 'dist', 'src', 'assets', 'images')
        : path.join(rootDir, 'src', 'assets', 'images');

      const readDirAsDataUrls = async (dirPath: string, urlPrefix: string, filterFn?: (name: string) => boolean) => {
        try {
          const entries = await fs.readdir(dirPath);
          for (const name of entries) {
            if (filterFn && !filterFn(name)) continue;
            const fullPath = path.join(dirPath, name);
            const stat = await fs.stat(fullPath);
            if (!stat.isFile()) continue;
            const buf = await fs.readFile(fullPath);
            const mime = getMimeType(fullPath);
            assetsMap[`${urlPrefix}/${name}`] = `data:${mime};base64,${buf.toString('base64')}`;
          }
        } catch {
          // Directory optional
        }
      };

      await readDirAsDataUrls(publicLogosDir, '/assets/aistudio');
      await readDirAsDataUrls(
        srcImagesDir,
        '/src/assets/images',
        (name) =>
          name.includes('logo') ||
          name.includes('emblem') ||
          name.includes('film_')
      );

      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.json({ assets: assetsMap });
    } catch {
      res.status(500).json({ error: 'Failed to bundle embedded assets' });
    }
  });

  app.get('/api/export-zip', async (req, res) => {
    const mode = req.query.mode === 'dist' ? 'dist' : 'source';
    const rootDir = process.cwd();
    const zip = new JSZip();

    const addDirRecursive = async (absDir: string, zipPrefix: string) => {
      let entries: string[] = [];
      try {
        entries = await fs.readdir(absDir);
      } catch {
        return;
      }
      for (const name of entries) {
        if (name === '.DS_Store' || name.endsWith('.log') || (name.startsWith('.env') && name !== '.env.example')) {
          continue;
        }
        const fullPath = path.join(absDir, name);
        const relZipPath = zipPrefix ? `${zipPrefix}/${name}` : name;
        const stat = await fs.stat(fullPath);
        if (stat.isDirectory()) {
          await addDirRecursive(fullPath, relZipPath);
        } else if (stat.isFile()) {
          const data = await fs.readFile(fullPath);
          zip.file(relZipPath, data);
        }
      }
    };

    try {
      if (mode === 'dist') {
        const distDir = path.join(rootDir, 'dist');
        try {
          const st = await fs.stat(distDir);
          if (!st.isDirectory()) throw new Error('missing');
        } catch {
          res.status(404).json({ error: 'Production dist folder has not been built yet.' });
          return;
        }
        await addDirRecursive(distDir, '');
      } else {
        const allowedFiles = [
          'index.html',
          'package.json',
          'server.ts',
          'vite.config.ts',
          'tsconfig.json',
          'capacitor.config.json',
          'metadata.json',
          '.gitignore',
          '.env.example',
          'bun.lock',
        ];
        for (const f of allowedFiles) {
          const fp = path.join(rootDir, f);
          try {
            const st = await fs.stat(fp);
            if (st.isFile()) {
              zip.file(f, await fs.readFile(fp));
            }
          } catch {
            // Optional file
          }
        }
        for (const dir of ['src', 'public', '.github']) {
          await addDirRecursive(path.join(rootDir, dir), dir);
        }
      }

      const zipBuf = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });
      const filename =
        mode === 'dist'
          ? `Sheri-TV-Web-Build-${new Date().toISOString().slice(0, 10)}.zip`
          : `Sheri-TV-Source-Code-${new Date().toISOString().slice(0, 10)}.zip`;

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', String(zipBuf.length));
      res.send(zipBuf);
    } catch {
      res.status(500).json({ error: 'Failed to create ZIP archive' });
    }
  });

  app.get('/api/bible-audio', async (req, res) => {
    const book = typeof req.query.book === 'string' ? req.query.book.replace(/[^A-Za-z0-9]/g, '') : '';
    const chapter = Number(req.query.chapter);
    const download = req.query.download === '1';

    if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > 150) {
      res.status(400).json({ error: 'Invalid book or chapter' });
      return;
    }

    const mp3Url = `https://audio.bible.helloao.org/api/arb_vdv/${book}/${chapter}/audio/wordproject.mp3`;
    try {
      const upstream = await fetch(mp3Url, {
        headers: { 'User-Agent': 'SheriTV/1.0' },
      });
      if (!upstream.ok || !upstream.body) {
        res.status(upstream.status || 502).end();
        return;
      }
      res.setHeader('Content-Type', 'audio/mpeg');
      if (download) {
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="Adel-Nasohi-${book}-${chapter}.mp3"`
        );
      }
      const len = upstream.headers.get('content-length');
      if (len) res.setHeader('Content-Length', len);
      const nodeStream = Readable.fromWeb(
        upstream.body as unknown as import('node:stream/web').ReadableStream
      );
      nodeStream.on('error', () => {
        if (!res.headersSent) res.status(502).end();
        else res.end();
      });
      nodeStream.pipe(res);
    } catch {
      if (!res.headersSent) res.status(502).json({ error: 'Audio unavailable' });
    }
  });

  app.get('/api/stream-proxy', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    if (!rawUrl) {
      res.status(400).json({ error: 'Missing url parameter' });
      return;
    }

    const controller = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) {
        controller.abort();
      }
    });

    try {
      const targetUrl = await validatePublicStreamUrl(rawUrl);
      const upstream = await fetch(targetUrl.toString(), {
        signal: controller.signal,
        headers: {
          'User-Agent': 'SheriTV/1.0',
          Accept: '*/*',
        },
      });

      if (!upstream.ok || !upstream.body) {
        res.status(upstream.status || 502).end();
        return;
      }

      const contentType =
        upstream.headers.get('content-type') || 'application/octet-stream';
      const isPlaylist =
        contentType.includes('mpegurl') ||
        targetUrl.pathname.toLowerCase().endsWith('.m3u8');

      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'no-cache');

      if (isPlaylist) {
        const text = await upstream.text();
        const rewritten = text
          .split(/\r?\n/)
          .map((line) => {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) return line;
            try {
              const absolute = new URL(trimmed, targetUrl).toString();
              return `/api/stream-proxy?url=${encodeURIComponent(absolute)}`;
            } catch {
              return line;
            }
          })
          .join('\n');

        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
        res.send(rewritten);
        return;
      }

      res.setHeader('Content-Type', contentType);
      const nodeStream = Readable.fromWeb(
        upstream.body as unknown as import('node:stream/web').ReadableStream
      );
      nodeStream.on('error', () => {
        if (!res.headersSent) res.status(502).end();
        else res.end();
      });
      nodeStream.pipe(res);
    } catch {
      if (!res.headersSent) {
        res.status(502).json({ error: 'Stream unavailable' });
      }
    }
  });

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    process.env.DISABLE_HMR = 'true';
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });

    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id="' + CSS.escape(id) + '"]').forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return pathname + "?" + queryToInject + (search ? "&" + search.slice(1) : "") + (hash || "");
}
export class ErrorOverlay {}
`);
    });

    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sheri TV server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
