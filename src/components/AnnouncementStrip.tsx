import { useState } from 'react';
import { X } from 'lucide-react';
import { LocalizedContent } from '../data/translations';

interface AnnouncementStripProps {
  t: LocalizedContent['announcement'];
}

export function AnnouncementStrip({ t }: AnnouncementStripProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-[#1F1613] dark:bg-[#0B0807] text-[#FAF9F6] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[38px] py-1.5 flex items-center justify-between gap-4 text-xs sm:text-sm">
        <p className="truncate font-medium text-[#E5DDD5]">
          {t.text}{' '}
          <a
            href="#booking"
            className="text-amber-300 underline underline-offset-2 hover:text-amber-200 ml-1.5 font-semibold whitespace-nowrap"
          >
            {t.cta}
          </a>
        </p>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={t.dismissLabel}
          className="p-1 rounded text-[#A89B93] hover:text-white transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
