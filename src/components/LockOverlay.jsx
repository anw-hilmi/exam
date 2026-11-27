import React, { useState, useCallback } from 'react';
import { Lock, Camera, CameraOff, KeyRound } from 'lucide-react';
import QrScannerBox from './QrScannerBox';

export default function LockOverlay({
  lastViolation,
  unlockPin,
  onUnlockSuccess,
  scannerReady,
  showToast,
}) {
  const [isScanningUnlock, setIsScanningUnlock] = useState(false);
  const [manualPin, setManualPin] = useState('');

  const handleScanSuccess = useCallback(
    (decodedText) => {
      let scannedPin = decodedText.trim();
      try {
        const parsed = JSON.parse(decodedText);
        if (parsed && parsed.type === 'EXAM_UNLOCK' && parsed.pin) {
          scannedPin = String(parsed.pin);
        }
      } catch (e) {
        // Gunakan teks mentah jika bukan JSON
      }

      if (scannedPin === unlockPin) {
        setIsScanningUnlock(false);
        onUnlockSuccess();
      } else {
        showToast('QR Code tidak cocok! Gunakan QR Buka Kunci dari Pengawas.', 'error');
      }
    },
    [unlockPin, onUnlockSuccess, showToast]
  );

  const handleScanError = useCallback(() => {
    showToast('Kamera tidak tersedia. Silakan gunakan input PIN Pengawas.', 'error');
    setIsScanningUnlock(false);
  }, [showToast]);

  const handleManualUnlock = (e) => {
    e.preventDefault();
    if (manualPin.trim() === unlockPin) {
      setIsScanningUnlock(false);
      setManualPin('');
      onUnlockSuccess();
    } else {
      showToast('PIN Pengawas salah!', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-rose-950/95 backdrop-blur-md text-white flex items-center justify-center p-4 overflow-y-auto select-none">
      <div className="max-w-md w-full bg-slate-900 border-2 border-rose-500/70 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-5 my-auto">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto animate-pulse">
          <Lock className="w-8 h-8" />
        </div>

        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold uppercase tracking-wider mb-2">
            Akses Soal Diblokir
          </span>
          <h2 className="text-2xl font-extrabold text-white">LAYAR UJIAN TERKUNCI!</h2>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            Sistem mendeteksi aktivitas keluar dari layar penuh atau perpindahan halaman. Hubungi
            pengawas untuk membuka kunci kembali.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-rose-950/70 border border-rose-800/80 text-left space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-rose-300 font-semibold">Penyebab Terkunci:</span>
            <span className="text-rose-200 font-mono">{lastViolation?.time || '--:--:--'}</span>
          </div>
          <p className="text-xs text-white font-medium">
            {lastViolation?.reason || 'Keluar dari mode layar penuh'}
          </p>
        </div>

        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={() => setIsScanningUnlock((prev) => !prev)}
            className="w-full py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-lg shadow-rose-950 transition-all flex items-center justify-center gap-2"
          >
            {isScanningUnlock ? (
              <>
                <CameraOff className="w-5 h-5" />
                <span>Tutup Kamera</span>
              </>
            ) : (
              <>
                <Camera className="w-5 h-5" />
                <span>Scan QR Buka Kunci Pengawas</span>
              </>
            )}
          </button>

          {isScanningUnlock && (
            <QrScannerBox
              elementId="unlock-qr-reader"
              helperText="Arahkan kamera ke QR Buka Kunci milik Pengawas"
              onScanSuccess={handleScanSuccess}
              onScanError={handleScanError}
              scannerReady={scannerReady}
            />
          )}

          <form onSubmit={handleManualUnlock} className="pt-2">
            <p className="text-xs text-slate-400 mb-2 flex items-center justify-center gap-1">
              <KeyRound className="w-3.5 h-3.5" />
              Atau masukkan PIN Pengawas secara manual:
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                value={manualPin}
                onChange={(e) => setManualPin(e.target.value)}
                placeholder="Masukkan PIN..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm text-center tracking-widest focus:outline-none focus:border-rose-500"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-semibold text-sm transition-all"
              >
                Buka
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}