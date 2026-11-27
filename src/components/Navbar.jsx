import { ShieldCheck, ArrowLeft } from "lucide-react";

export default function Navbar({ isProctorRoute, onNavigateStudent }) {
  return (
    <header className="bg-surface border-b border-cream-200 sticky top-0 z-30 shadow-2xs">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-cream-700 flex items-center justify-center text-white shadow-sm shadow-cream-200">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-cream-900 text-base sm:text-lg leading-tight">
              ExamGuard Web
            </h1>
            <p className="text-[11px] text-cream-600 font-medium">
              {isProctorRoute
                ? "Portal Pengawas & Generator QR"
                : "Sistem Ujian Terawasi"}
            </p>
          </div>
        </div>

        {isProctorRoute ? (
          <button
            type="button"
            onClick={onNavigateStudent}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cream-100 hover:bg-cream-200 text-cream-800 border border-cream-200 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Halaman Peserta
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Mode Peserta
          </span>
        )}
      </div>
    </header>
  );
}
