import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import { Language } from '../types';

interface OfflineIndicatorProps {
  language: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ language }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  const isAr = language === 'ar';

  return (
    <div
      role="status"
      className="fixed bottom-24 start-4 z-50 flex items-center gap-2 rounded-xl bg-[#9E720A] text-white px-3.5 py-2 text-xs font-semibold shadow-lg border border-[#E6B94D]/40"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {isAr
          ? 'وضع عدم الاتصال — يتم استخدام المحتوى المحفوظ محلياً'
          : 'Offline Mode — Using locally cached content'}
      </span>
    </div>
  );
};
