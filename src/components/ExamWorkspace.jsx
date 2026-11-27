import React, { useState, useEffect } from 'react';
import { Check, Copy, Clock, LogOut } from 'lucide-react';
import { copyToClipboard } from '../utils/examHelpers';

export default function ExamWorkspace({ examState, onRequestFinish, showToast }) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [copiedToken, setCopiedToken] = useState(false);

  useEffect(() => {
    setIframeLoading(true);
  }, [examState.formUrl]);

  useEffect(() => {
    if (!examState.startTime) return;
    const updateTimer = () => {
      const diff = Math.max(0, Math.floor((Date.now() - examState.startTime) / 1000));
      setElapsedSeconds(diff);
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [examState.startTime]);

  const formatDuration = (totalSec) => {
    const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const handleCopyToken = () => {
    if (!examState.formToken) return;
    copyToClipboard(examState.formToken).then(() => {
      setCopiedToken(true);
      showToast(
        `Token "${examState.formToken}" disalin! Tempelkan di kolom Token Google Form.`,
        'success'
      );
      setTimeout(() => setCopiedToken(false), 2500);
    });
  };

  const violationCount = examState.violations?.length || 0;

  return (
    <div className="fixed inset-0 z-40 bg-slate-900 flex flex-col select-none">
      <div className="h-14 bg-slate-900 text-white px-3 sm:px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="font-bold text-xs sm:text-sm tracking-wide">
            UJIAN BERLANGSUNG
          </span>

          {violationCount > 0 && (
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
              Pelanggaran: <span className="ml-1 text-amber-400">{violationCount}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {examState.formToken && (
            <div className="flex items-center gap-1.5 bg-indigo-950/90 border border-indigo-700/70 px-2.5 py-1 rounded-lg">
              <span className="text-[11px] text-indigo-300">Token:</span>
              <code className="text-xs font-bold text-white tracking-wider">
                {examState.formToken}
              </code>
              <button
                type="button"
                onClick={handleCopyToken}
                title="Salin Token"
                className="text-indigo-300 hover:text-white ml-1"
              >
                {copiedToken ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}

          <div className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-mono font-semibold text-slate-200 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
            <span>{formatDuration(elapsedSeconds)}</span>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={onRequestFinish}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-all flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Selesai</span>
          </button>
        </div>
      </div>

      <div className="flex-1 bg-white relative w-full h-full overflow-hidden">
        {iframeLoading && (
          <div className="absolute inset-0 bg-slate-50 flex flex-col items-center justify-center z-10">
            <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-3" />
            <p className="text-sm font-medium text-slate-600">
              Memuat Lembar Soal Google Form...
            </p>
          </div>
        )}

        <iframe
          src={examState.formUrl}
          title="Lembar Ujian Google Form"
          className="w-full h-full border-0"
          onLoad={() => setIframeLoading(false)}
          allow="fullscreen"
        />
      </div>
    </div>
  );
}