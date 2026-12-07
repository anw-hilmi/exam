import { useState, useCallback, useRef, useEffect } from "react";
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

const LOBBY_STORAGE_KEY = "examguard_student_lobby_v1";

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

  // Pulihkan pilihan ruangan & URL QR dari localStorage saat pertama buka
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LOBBY_STORAGE_KEY) || "{}");
      if (!selectedClass && saved.selectedClass) {
        setSelectedClass(saved.selectedClass);
      }
      if (!formUrl && saved.formUrl) {
        setFormUrl(saved.formUrl);
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Simpan otomatis ke localStorage setiap kali ruangan atau URL berubah
  useEffect(() => {
    try {
      localStorage.setItem(
        LOBBY_STORAGE_KEY,
        JSON.stringify({ selectedClass, formUrl }),
      );
    } catch {
      // Abaikan
    }
  }, [selectedClass, formUrl]);

  const handleToggleScanner = () => {
    scanLockRef.current = false;
    setIsScanning((prev) => !prev);
  };

  const handleResetScan = () => {
    scanLockRef.current = false;
    setFormUrl("");
    try {
      localStorage.setItem(
        LOBBY_STORAGE_KEY,
        JSON.stringify({ selectedClass, formUrl: "" }),
      );
    } catch {
      // Abaikan
    }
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
            showToast("QR Code ujian berhasil dipindai!", "success");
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
          showToast("QR Code ujian berhasil dipindai!", "success");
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
        showToast("QR Code ujian berhasil dipindai!", "success");
      } else {
        showToast("QR Code tidak valid. Pindai QR dari pengawas.", "error");
      }
    },
    [setFormUrl, showToast],
  );

  const handleScanError = useCallback(() => {
    showToast("Kamera tidak dapat diakses. Izinkan akses kamera.", "error");
    setIsScanning(false);
  }, [showToast]);

  const handleStartClick = () => {
    if (!formUrl) {
      showToast("Silakan pindai QR Code Ujian terlebih dahulu.", "error");
      return;
    }
    if (!selectedClass) {
      showToast("Silakan pilih ruangan Anda terlebih dahulu.", "error");
      return;
    }
    setIsScanning(false);
    onStartExam({ url: formUrl, studentClass: selectedClass });
  };

  const isDataReady = Boolean(formUrl);
  const canStart = isDataReady && Boolean(selectedClass);

  return (
    <div className="max-w-lg mx-auto px-1 sm:px-0">
      <div className="bg-surface rounded-2xl sm:rounded-3xl border border-cream-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 bg-cream-50/70 border-b border-cream-200 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-cream-100 border border-cream-200 text-cream-700 flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-cream-900 leading-snug">
              Masuk Ruang Ujian
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Pindai QR soal & pilih ruangan sebelum memulai.
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {/* Langkah 1: Scan QR */}
          <div className="space-y-2">
            <span className="block text-[11px] font-bold text-cream-700 uppercase tracking-wider">
              1. Tautan Soal Ujian
            </span>

            {isDataReady ? (
              <div className="p-3.5 sm:p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-emerald-900">
                      Lembar Soal Siap
                    </p>
                    <p className="text-[11px] sm:text-xs text-emerald-700 leading-relaxed">
                      QR Code berhasil terbaca dan tersimpan.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleResetScan}
                  className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-surface hover:bg-emerald-100/70 text-emerald-700 border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Scan Ulang</span>
                </button>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={handleToggleScanner}
                  className="w-full py-3.5 px-4 rounded-xl bg-cream-100 hover:bg-cream-200/80 active:scale-[0.99] text-cream-900 font-semibold text-xs sm:text-sm border border-cream-200 transition-all flex items-center justify-center gap-2.5"
                >
                  {isScanning ? (
                    <>
                      <CameraOff className="w-5 h-5 text-rose-600 shrink-0" />
                      <span>Tutup Kamera Scanner</span>
                    </>
                  ) : (
                    <>
                      <QrCode className="w-5 h-5 text-cream-700 shrink-0" />
                      <span>Scan QR Code Ujian (Kamera)</span>
                    </>
                  )}
                </button>

                {isScanning && (
                  <QrScannerBox
                    elementId="student-qr-reader"
                    helperText="Arahkan kamera ke QR Code Ujian di depan kelas"
                    onScanSuccess={handleScanSuccess}
                    onScanError={handleScanError}
                    scannerReady={scannerReady}
                  />
                )}
              </div>
            )}
          </div>

          {/* Langkah 2: Pilih Ruangan */}
          <div className="space-y-1.5">
            <label
              htmlFor="select-ruangan"
              className="block text-[11px] font-bold text-cream-700 uppercase tracking-wider"
            >
              2. Pilih Ruangan <span className="text-rose-500">*</span>
            </label>
            <select
              id="select-ruangan"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-cream-200 bg-cream-50/60 text-sm font-semibold text-cream-900 focus:outline-none focus:ring-2 focus:ring-cream-600 focus:bg-surface transition-all"
            >
              <option value="">-- Pilih Ruangan Anda --</option>
              {ALL_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  Ruangan {cls}
                </option>
              ))}
            </select>
          </div>

          {/* Aturan Ringkas */}
          <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200 space-y-2">
            <p className="text-xs font-bold text-cream-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Tata Tertib Pengawasan:</span>
            </p>
            <ul className="text-[11px] sm:text-xs text-slate-600 space-y-1.5 pl-4 list-disc leading-relaxed">
              <li>
                Ujian berjalan dalam mode{" "}
                <strong className="text-cream-900">Layar Penuh</strong>.
              </li>
              <li>
                Keluar layar penuh, pindah aplikasi/tab, atau refresh akan{" "}
                <strong className="text-rose-700">MENGUNCI LAYAR</strong>.
              </li>
              <li>
                Buka kunci hanya dapat dilakukan dengan memindai ulang{" "}
                <strong className="text-cream-900">QR Code Ujian</strong>.
              </li>
            </ul>
          </div>

          <button
            type="button"
            disabled={!canStart}
            onClick={handleStartClick}
            className={`w-full py-3.5 px-5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
              canStart
                ? "bg-cream-700 hover:bg-cream-800 active:scale-[0.99] text-white shadow-md shadow-cream-200 cursor-pointer"
                : "bg-cream-100 text-cream-300 border border-cream-200 cursor-not-allowed"
            }`}
          >
            <Play className="w-4 h-4 fill-current shrink-0" />
            <span>Mulai Ujian Sekarang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
