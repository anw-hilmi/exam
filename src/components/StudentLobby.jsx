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
import { ALL_CLASSES } from "../utils/firebase";

export default function StudentLobby({
  formUrl,
  setFormUrl,
  selectedClass,
  setSelectedClass,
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
    setIsScanning(true);
  };

  const handleScanSuccess = useCallback(
    (decodedText) => {
      if (scanLockRef.current) return;

      if (decodedText.includes("#exam=")) {
        try {
          const encoded = decodedText.split("#exam=")[1];
          const data = JSON.parse(decodeURIComponent(atob(encoded)));
          if (data && data.url) {
            scanLockRef.current = true;
            setFormUrl(data.url);
            setIsScanning(false);
            showToast("QR Code berhasil dipindai!", "success");
            return;
          }
        } catch {
          // Lanjut cek format lain
        }
      }

      try {
        const data = JSON.parse(decodedText);
        if (data && data.url) {
          scanLockRef.current = true;
          setFormUrl(data.url);
          setIsScanning(false);
          showToast("QR Code berhasil dipindai!", "success");
          return;
        }
      } catch {
        // Lanjut cek URL langsung
      }

      if (
        decodedText.includes("http") ||
        decodedText.includes("docs.google.com") ||
        decodedText.includes("forms.gle")
      ) {
        scanLockRef.current = true;
        setFormUrl(decodedText);
        setIsScanning(false);
        showToast("QR Code berhasil dipindai!", "success");
      } else {
        showToast("QR Code tidak valid.", "error");
      }
    },
    [setFormUrl, showToast],
  );

  const handleScanError = useCallback(() => {
    showToast("Kamera tidak dapat diakses.", "error");
    setIsScanning(false);
  }, [showToast]);

  const handleStartClick = () => {
    if (!formUrl) {
      showToast("Silakan pindai QR Code Ujian terlebih dahulu.", "error");
      return;
    }
    if (!selectedClass) {
      showToast("Silakan pilih ruangan terlebih dahulu.", "error");
      return;
    }
    setIsScanning(false);
    onStartExam({ url: formUrl, studentClass: selectedClass });
  };

  const isDataReady = Boolean(formUrl);
  const canStart = isDataReady && Boolean(selectedClass);

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="bg-surface rounded-2xl border border-cream-200 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 bg-cream-50/60 border-b border-cream-200 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-cream-100 border border-cream-200 text-cream-700 flex items-center justify-center shrink-0 mt-0.5">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-cream-900">
              Masuk Ruang Ujian
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Pindai QR Code dan pilih ruangan untuk memuat soal ujian.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {isDataReady ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-emerald-900">
                    QR Code Berhasil Terbaca!
                  </p>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    Pilih ruangan Anda di bawah, lalu tekan{" "}
                    <strong>Mulai Ujian</strong>.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetScan}
                className="px-2.5 py-1.5 rounded-lg bg-surface hover:bg-emerald-100/70 text-emerald-700 border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-all"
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
                className="w-full py-3.5 px-4 rounded-xl bg-cream-100 hover:bg-cream-200/80 text-cream-800 font-semibold text-sm border border-cream-200 transition-all flex items-center justify-center gap-2.5"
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
                  helperText="Arahkan kamera ke QR Code Ujian"
                  onScanSuccess={handleScanSuccess}
                  onScanError={handleScanError}
                  scannerReady={scannerReady}
                />
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-cream-900 uppercase tracking-wider mb-1.5">
              Pilih ruangan <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-cream-200 bg-cream-50/50 text-sm font-medium text-cream-900 focus:outline-none focus:ring-2 focus:ring-cream-600 focus:bg-surface transition-all"
            >
              <option value="">-- Pilih Ruangan Anda --</option>
              {ALL_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  Ruangan {cls}
                </option>
              ))}
            </select>
          </div>

          <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200 space-y-1.5">
            <p className="text-xs font-bold text-cream-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              Sistem Pengawasan Aktif:
            </p>
            <ul className="text-xs text-slate-600 space-y-1 pl-5 list-disc">
              <li>
                Layar otomatis masuk mode{" "}
                <strong className="text-cream-900">
                  Layar Penuh (Fullscreen)
                </strong>
                .
              </li>
              <li>
                Jika keluar layar penuh, pindah tab, atau me-refresh halaman,
                layar soal akan{" "}
                <strong className="text-cream-900">TERKUNCI OTOMATIS</strong>.
              </li>
              <li>
                Untuk membuka kunci, peserta wajib memindai ulang{" "}
                <strong className="text-cream-900">QR Code Ujian</strong> di
                depan kelas.
              </li>
            </ul>
          </div>

          <button
            type="button"
            disabled={!canStart}
            onClick={handleStartClick}
            className={`w-full py-3.5 px-5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
              canStart
                ? "bg-cream-700 hover:bg-cream-800 active:scale-[0.99] text-white shadow-md shadow-cream-200 cursor-pointer"
                : "bg-cream-100 text-cream-300 border border-cream-200 cursor-not-allowed"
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
