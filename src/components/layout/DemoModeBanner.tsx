import React from 'react';
import { Info, RotateCcw } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export function DemoModeBanner() {
  const { mode, resetDemoData } = useApp();
  const toast = useToast();

  if (mode === 'firebase') return null;

  return (
    <div className="bg-gradient-to-r from-[#0B3F2B] via-[#094D47] to-[#0E6A79] text-white text-xs no-print">
      <div className="container flex flex-wrap items-center justify-between gap-2 py-2">
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-[#57E5DD] shrink-0" />
          <span>
            <strong className="font-semibold">Interactive Demo Mode:</strong> Sample data is active in this session. Configure Firebase keys in <code className="rounded bg-white/15 px-1.5 py-0.5 text-[11px]">.env</code> for live database & authentication.
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            resetDemoData();
            toast.info('Demo data reset', 'All sample records were restored to their initial state.');
          }}
          className="inline-flex items-center gap-1 rounded bg-white/15 px-2.5 py-1 font-medium text-white hover:bg-white/25 transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
