// === FinishExamModal.jsx ===
import { LogOut, X } from "lucide-react";

export default function FinishExamModal({ isOpen, onClose, onConfirmExit }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-cream-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-surface rounded-2xl shadow-xl border border-cream-200 overflow-hidden">
        <div className="p-4 sm:p-5 bg-cream-50/70 border-b border-cream-200 flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-cream-900 flex items-center gap-2">
            <LogOut className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Akhiri Sesi Ujian</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-cream-600 hover:text-cream-900 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Pastikan jawaban Google Form Anda sudah dikirim (
            <strong className="text-cream-900">Submit / Kirim</strong>) sebelum
            keluar dari ruang ujian.
          </p>

          <div className="flex flex-col-reverse sm:flex-row gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:flex-1 py-2.5 px-4 rounded-xl border border-cream-200 bg-cream-50 hover:bg-cream-100 text-cream-800 font-semibold text-xs transition-all"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirmExit}
              className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm transition-all"
            >
              Ya, Keluar Ujian
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
