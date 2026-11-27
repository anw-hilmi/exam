import { useState, useCallback } from "react";
import { ShieldAlert, QrCode, CameraOff, LogOut } from "lucide-react";
import QrScannerBox from "./QrScannerBox";

export default function LockOverlay({
  lastViolation,
  onUnlockSuccess,
  onForceExit,
  scannerReady,
  showToast,
}) {
  const [isScanning, setIsScanning] = useState(false);

  const handleScanSuccess = useCallback(
    (decodedText) => {
      const isValidExamQr =
        decodedText.includes("#exam=") ||
        decodedText.includes("docs.google.com/forms") ||
        decodedText.includes("forms.gle") ||
        decodedText.includes("http");

      if (isValidExamQr) {
        setIsScanning(false);
        onUnlockSuccess();
        return;
      }

      try {
        const data = JSON.parse(decodedText);
        if (data && (data.url || data.type === "EXAM_UNLOCK")) {
          setIsScanning(false);
          onUnlockSuccess();
          return;
        }
      } catch {
        // Invalid
      }

      showToast(
        "QR Code tidak valid. Pindai QR Code Ujian dari pengawas.",
        "error",
      );
    },
    [onUnlockSuccess, showToast],
  );

  const handleScanError = useCallback(() => {
    showToast(
      "Kamera tidak dapat diakses. Periksa izin kamera browser.",
      "error",
    );
    setIsScanning(false);
  }, [showToast]);

  return (
    <div className="fixed inset-0 z-50 bg-cream-900/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="max-w-md w-full bg-surface rounded-3xl shadow-2xl border border-cream-200 overflow-hidden">
        <div className="bg-rose-600 p-6 text-center text-white space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-white/15 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">
            LAYAR UJIAN TERKUNCI
          </h2>
          <p className="text-xs text-rose-100">
            Sistem mendeteksi aktivitas keluar dari halaman ujian.
          </p>
        </div>

        <div className="p-6 space-y-5">
          {lastViolation && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
              <p className="font-bold uppercase tracking-wider text-rose-700">
                Pelanggaran Terdeteksi ({lastViolation.time}):
              </p>
              <p className="font-medium">{lastViolation.reason}</p>
            </div>
          )}

          <div className="space-y-3">
            <p className="text-xs text-slate-600 text-center">
              Lapor ke pengawas dan pindai ulang{" "}
              <strong className="text-cream-900">QR Code Ujian</strong> untuk
              melanjutkan pengerjaan soal.
            </p>

            <button
              type="button"
              onClick={() => setIsScanning((prev) => !prev)}
              className="w-full py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2"
            >
              {isScanning ? (
                <>
                  <CameraOff className="w-4 h-4" />
                  <span>Tutup Kamera</span>
                </>
              ) : (
                <>
                  <QrCode className="w-4 h-4" />
                  <span>Scan QR Ujian untuk Buka Kunci</span>
                </>
              )}
            </button>

            {isScanning && (
              <QrScannerBox
                elementId="unlock-qr-reader"
                helperText="Arahkan kamera ke QR Code Ujian yang ditampilkan pengawas"
                onScanSuccess={handleScanSuccess}
                onScanError={handleScanError}
                scannerReady={scannerReady}
              />
            )}
          </div>

          <div className="pt-3 border-t border-cream-200 text-center">
            <button
              type="button"
              onClick={onForceExit}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-cream-600 hover:text-rose-600 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar & Reset Sesi Ujian
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
