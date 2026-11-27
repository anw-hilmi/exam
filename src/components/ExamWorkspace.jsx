import { useState, useEffect } from "react";
import { Clock, LogOut } from "lucide-react";

export default function ExamWorkspace({ examState, onRequestFinish }) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [iframeLoading, setIframeLoading] = useState(true);

  useEffect(() => {
    if (!examState.startTime) return;
    const updateTimer = () => {
      const diff = Math.max(
        0,
        Math.floor((Date.now() - examState.startTime) / 1000),
      );
      setElapsedSeconds(diff);
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [examState.startTime]);

  const formatDuration = (totalSec) => {
    const hrs = String(Math.floor(totalSec / 3600)).padStart(2, "0");
    const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
    const secs = String(totalSec % 60).padStart(2, "0");
    return `${hrs}:${mins}:${secs}`;
  };

  const violationCount = examState.violations?.length || 0;

  return (
    <div className="fixed inset-0 z-40 bg-cream-50 flex flex-col select-none">
      <div className="h-14 bg-surface text-slate-800 px-3 sm:px-5 flex items-center justify-between border-b border-cream-200 shadow-2xs shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="font-bold text-xs sm:text-sm tracking-wide text-cream-900">
            UJIAN BERLANGSUNG
          </span>

          {violationCount > 0 && (
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
              Pelanggaran:{" "}
              <span className="ml-1 font-bold text-amber-700">
                {violationCount}
              </span>
            </span>
          )}
        </div>

        <div className="px-3 py-1 rounded-lg bg-cream-100 border border-cream-200 text-xs font-mono font-bold text-cream-800 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-cream-600 hidden sm:inline" />
          <span>{formatDuration(elapsedSeconds)}</span>
        </div>

        <div>
          <button
            type="button"
            onClick={onRequestFinish}
            className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-2xs transition-all flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Selesai</span>
          </button>
        </div>
      </div>

      <div className="flex-1 bg-surface relative w-full h-full overflow-hidden">
        {iframeLoading && (
          <div className="absolute inset-0 bg-cream-50 flex flex-col items-center justify-center z-10">
            <div className="w-10 h-10 border-4 border-cream-200 border-t-cream-700 rounded-full animate-spin mb-3" />
            <p className="text-sm font-medium text-cream-800">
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
