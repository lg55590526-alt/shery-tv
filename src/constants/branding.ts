import { AppSettings } from '../types';

export const SHERI_EN_LOGO_SRC = '/src/assets/images/sheri_tv_english_logo_1797156353477.jpg';
export const SHERI_EMBLEM_SRC = '/src/assets/images/siri_tv_logo_1797087253050.jpg';

export function getBrandLogoSrc(settings: AppSettings): string {
  const variant = settings.logoVariant || 'en';
  if (variant === 'emblem') return SHERI_EMBLEM_SRC;
  if (variant === 'auto') {
    return settings.language === 'en' ? SHERI_EN_LOGO_SRC : SHERI_EMBLEM_SRC;
  }
  return SHERI_EN_LOGO_SRC;
}
