import React, { useState, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function FinishExamModal({
  isOpen,
  unlockPin,
  onClose,
  onConfirmExit,
  showToast,
}) {
  const [exitPin, setExitPin] = useState('');

  useEffect(() => {
    if (isOpen) setExitPin('');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (exitPin.trim() !== unlockPin) {
      showToast('PIN Pengawas salah! Minta pengawas memasukkan PIN untuk keluar.', 'error');
      return;
    }
    setExitPin('');
    onConfirmExit();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-white rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">Akhiri Sesi Ujian?</h3>
            <p className="text-xs text-slate-500">
              Pastikan Anda sudah menekan tombol <strong>Kirim (Submit)</strong> di Google Form.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Masukkan PIN Pengawas untuk Keluar:
            </label>
            <input
              type="password"
              autoFocus
              value={exitPin}
              onChange={(e) => setExitPin(e.target.value)}
              placeholder="PIN Pengawas (Default: 123456)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm"
            >
              Keluar Ujian
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}