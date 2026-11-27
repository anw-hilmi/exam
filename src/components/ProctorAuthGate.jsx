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
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Portal Khusus Pengawas
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Masukkan kode akses guru/pengawas untuk membuat QR Code ujian dan QR
            Buka Kunci.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Kode Akses Pengawas
            </label>
            <input
              type="password"
              autoFocus
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Masukkan kode akses..."
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition-all"
          >
            Buka Portal Pengawas
          </button>
        </form>

        <div className="pt-2 border-t border-slate-100 text-center">
          <button
            type="button"
            onClick={onBackToStudent}
            className="text-xs font-medium text-slate-500 hover:text-indigo-600 transition-colors"
          >
            &larr; Kembali ke Halaman Ujian Peserta
          </button>
        </div>
      </div>
    </div>
  );
}
