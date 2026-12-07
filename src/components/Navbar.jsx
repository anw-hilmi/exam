import { ArrowLeft } from "lucide-react";

export default function Navbar({ isProctorRoute, onNavigateStudent }) {
  return (
    <header className="bg-surface border-b border-cream-200 sticky top-0 z-30 shadow-2xs">
      <div className="max-w-4xl mx-auto px-3.5 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 flex items-center justify-center shrink-0">
            <img
              src="/pwa-192x192.png"
              alt="Logo MTs. Assya'diyah"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-cream-900 text-sm sm:text-lg leading-tight truncate">
              ExamGuard Web
            </h1>
            <p className="text-[11px] text-cream-600 font-medium truncate">
              {isProctorRoute
                ? "Portal Pengawas & QR"
                : "Sistem Ujian Terawasi"}
            </p>
          </div>
        </div>

        <div className="shrink-0">
          {isProctorRoute ? (
            <button
              type="button"
              onClick={onNavigateStudent}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-cream-100 hover:bg-cream-200 text-cream-800 border border-cream-200 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xs:inline sm:inline">
                Halaman Peserta
              </span>
              <span className="xs:hidden sm:hidden">Peserta</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span>Peserta</span>
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
