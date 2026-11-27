import { useState, useCallback, useRef } from "react";
import {
  GraduationCap,
  QrCode,
  CameraOff,
  AlertTriangle,
  Play,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import QrScannerBox from "./QrScannerBox";

export default function StudentLobby({
  formUrl,
  setFormUrl,
  formToken,
  setFormToken,
  unlockPin,
  setUnlockPin,
  onStartExam,
  scannerReady,
  showToast,
}) {
  const [isScanning, setIsScanning] = useState(false);
  const scanLockRef = useRef(false);

  const handleToggleScanner = () => {
    scanLockRef.current = false;
    setIsScanning((prev) => !prev);
  };

  const handleResetScan = () => {
    scanLockRef.current = false;
    setFormUrl("");
    setFormToken("");
    setUnlockPin("123456");
    setIsScanning(true);
  };

  const handleScanSuccess = useCallback(
    (decodedText) => {
      if (scanLockRef.current) return;

      // 1. Cek format URL dengan hash #exam=...
      if (decodedText.includes("#exam=")) {
        try {
          const encoded = decodedText.split("#exam=")[1];
          const data = JSON.parse(decodeURIComponent(atob(encoded)));
          if (data && data.url) {
            scanLockRef.current = true;
            setFormUrl(data.url);
            setFormToken(data.token || "");
            setUnlockPin(data.pin || "123456");
            setIsScanning(false);
            showToast(
              "QR Code berhasil dipindai! Silakan klik Mulai Ujian.",
              "success",
            );
            return;
          }
        } catch {
          // Lanjut cek format lain
        }
      }

      // 2. Cek format JSON lama
      try {
        const data = JSON.parse(decodedText);
        if (data && data.url) {
          scanLockRef.current = true;
          setFormUrl(data.url);
          setFormToken(data.token || "");
          setUnlockPin(data.pin || "123456");
          setIsScanning(false);
          showToast(
            "QR Code berhasil dipindai! Silakan klik Mulai Ujian.",
            "success",
          );
          return;
        }
      } catch {
        // Lanjut cek URL Google Form langsung
      }

      // 3. Cek format URL Google Form langsung
      if (
        decodedText.includes("http") ||
        decodedText.includes("docs.google.com") ||
        decodedText.includes("forms.gle")
      ) {
        scanLockRef.current = true;
        setFormUrl(decodedText);
        setIsScanning(false);
        showToast(
          "QR Code berhasil dipindai! Silakan klik Mulai Ujian.",
          "success",
        );
      } else {
        showToast(
          "QR Code tidak valid. Pastikan Anda memindai QR Ujian.",
          "error",
        );
      }
    },
    [setFormUrl, setFormToken, setUnlockPin, showToast],
  );

  const handleScanError = useCallback(() => {
    showToast(
      "Kamera tidak dapat diakses. Pastikan izin kamera pada browser sudah diaktifkan.",
      "error",
    );
    setIsScanning(false);
  }, [showToast]);

  const handleStartClick = () => {
    if (!formUrl) {
      showToast("Silakan pindai QR Code Ujian terlebih dahulu.", "error");
      return;
    }
    setIsScanning(false);
    onStartExam({
      url: formUrl,
      token: formToken,
      pin: unlockPin,
    });
  };

  const isDataReady = Boolean(formUrl);

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Masuk Ruang Ujian
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Pindai QR Code yang diberikan pengawas untuk memuat soal ujian.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Status Berhasil Scan atau Tombol Scanner */}
          {isDataReady ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-emerald-900">
                    QR Code Berhasil Terbaca!
                  </p>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    Data ujian sudah siap. Tekan tombol{" "}
                    <strong>Mulai Ujian</strong> di bawah untuk membuka soal.
                  </p>
                  {formToken && (
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-xs font-semibold">
                      Token Soal: {formToken}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetScan}
                className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-emerald-100/70 text-emerald-700 border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Scan Ulang
              </button>
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={handleToggleScanner}
                className="w-full py-3.5 px-4 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-sm border border-indigo-200 transition-all flex items-center justify-center gap-2.5"
              >
                {isScanning ? (
                  <>
                    <CameraOff className="w-5 h-5" />
                    <span>Tutup Kamera Scanner</span>
                  </>
                ) : (
                  <>
                    <QrCode className="w-5 h-5" />
                    <span>Scan QR Code Ujian (Kamera)</span>
                  </>
                )}
              </button>

              {isScanning && (
                <QrScannerBox
                  elementId="student-qr-reader"
                  helperText="Arahkan kamera ke QR Code Ujian yang diberikan pengawas"
                  onScanSuccess={handleScanSuccess}
                  onScanError={handleScanError}
                  scannerReady={scannerReady}
                />
              )}
            </div>
          )}

          {/* Kotak Info Aturan Pengawasan */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              Sistem Pengawasan Aktif:
            </p>
            <ul className="text-xs text-slate-600 space-y-1 pl-5 list-disc">
              <li>
                Layar otomatis masuk mode{" "}
                <strong>Layar Penuh (Fullscreen)</strong>.
              </li>
              <li>
                Jika keluar layar penuh, pindah tab, atau me-refresh halaman,
                layar soal akan <strong>TERKUNCI OTOMATIS</strong>.
              </li>
              <li>
                Untuk membuka kunci, peserta wajib memindai{" "}
                <strong>QR Buka Kunci</strong> atau memasukkan{" "}
                <strong>PIN Pengawas</strong>.
              </li>
            </ul>
          </div>

          {/* Tombol Mulai Ujian */}
          <button
            type="button"
            disabled={!isDataReady}
            onClick={handleStartClick}
            className={`w-full py-3.5 px-5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
              isDataReady
                ? "bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white shadow-md shadow-indigo-200 cursor-pointer"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            Mulai Ujian & Kunci Layar Penuh
          </button>
        </div>
      </div>
    </div>
  );
}
