// === ProctorAuthGate.jsx ===
import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import {
  PROCTOR_AUTH_KEY,
  PROCTOR_ACCESS_PASSWORD,
} from "../utils/examHelpers";

export default function ProctorAuthGate({
  onAuthenticated,
  onBackToStudent,
  showToast,
}) {
  const [passwordInput, setPasswordInput] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput.trim() === PROCTOR_ACCESS_PASSWORD) {
      sessionStorage.setItem(PROCTOR_AUTH_KEY, "true");
      onAuthenticated();
      showToast("Akses pengawas berhasil diverifikasi.", "success");
    } else {
      showToast("Kode akses pengawas salah!", "error");
    }
  };

  return (
    <div className="max-w-md mx-auto px-1 sm:px-0">
      <div className="bg-surface rounded-2xl border border-cream-200 shadow-sm p-5 sm:p-7 space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-cream-100 border border-cream-200 text-cream-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-cream-900">
            Portal Khusus Pengawas
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Masukkan kode akses guru atau pengawas untuk membuat QR Code dan
            memantau peserta ujian.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label
              htmlFor="proctor-code"
              className="block text-xs font-semibold text-cream-800 uppercase tracking-wider mb-1.5"
            >
              Kode Akses Pengawas
            </label>
            <input
              id="proctor-code"
              type="password"
              autoFocus
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Masukkan kode akses..."
              className="w-full px-4 py-3 rounded-xl border border-cream-200 bg-cream-50/50 text-sm text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-cream-600 focus:bg-surface transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-cream-700 hover:bg-cream-800 text-white font-bold text-xs sm:text-sm shadow-sm shadow-cream-200 transition-all"
          >
            Buka Portal Pengawas
          </button>
        </form>

        <div className="pt-3 border-t border-cream-100 text-center">
          <button
            type="button"
            onClick={onBackToStudent}
            className="text-xs font-medium text-cream-600 hover:text-cream-900 transition-colors"
          >
            &larr; Kembali ke Halaman Ujian Peserta
          </button>
        </div>
      </div>
    </div>
  );
}
