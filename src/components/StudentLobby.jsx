import { useState, useCallback } from "react";
import {
  GraduationCap,
  QrCode,
  CameraOff,
  AlertTriangle,
  Play,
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

  const handleScanSuccess = useCallback(
    (decodedText) => {
      if (decodedText.includes("#exam=")) {
        try {
          const encoded = decodedText.split("#exam=")[1];
          const data = JSON.parse(decodeURIComponent(atob(encoded)));
          if (data && data.url) {
            setFormUrl(data.url);
            if (data.token) setFormToken(data.token);
            if (data.pin) setUnlockPin(data.pin);
            setIsScanning(false);
            showToast("QR Code Ujian terbaca! Memulai ujian...", "success");
            onStartExam({
              url: data.url,
              token: data.token || "",
              pin: data.pin || "123456",
            });
            return;
          }
        } catch {
          // Lanjut cek format lain
        }
      }

      try {
        const data = JSON.parse(decodedText);
        if (data && data.url) {
          setFormUrl(data.url);
          if (data.token) setFormToken(data.token);
          if (data.pin) setUnlockPin(data.pin);
          setIsScanning(false);
          showToast("QR Code Ujian terbaca! Memulai ujian...", "success");
          onStartExam({
            url: data.url,
            token: data.token || "",
            pin: data.pin || "123456",
          });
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
        setFormUrl(decodedText);
        setIsScanning(false);
        showToast(
          "Link Google Form dari QR terbaca! Memulai ujian...",
          "success",
        );
        onStartExam({
          url: decodedText,
          token: formToken,
          pin: unlockPin,
        });
      } else {
        showToast(
          "QR Code tidak valid. Pastikan Anda memindai QR Ujian.",
          "error",
        );
      }
    },
    [
      formToken,
      unlockPin,
      setFormUrl,
      setFormToken,
      setUnlockPin,
      onStartExam,
      showToast,
    ],
  );

  const handleScanError = useCallback(() => {
    showToast(
      "Kamera tidak dapat diakses. Pastikan izin kamera aktif atau gunakan input link manual.",
      "error",
    );
    setIsScanning(false);
  }, [showToast]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsScanning(false);
    onStartExam({
      url: formUrl,
      token: formToken,
      pin: unlockPin,
    });
  };

  const isShortlink = formUrl && formUrl.includes("forms.gle");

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
              Pindai QR Code dari pengawas atau tempel link Google Form ujian
              secara langsung.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div>
            <button
              type="button"
              onClick={() => setIsScanning((prev) => !prev)}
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

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="flex-shrink mx-3 text-xs font-medium text-slate-400 uppercase tracking-wider">
              Atau Input Manual Link Form
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Link Google Form <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formUrl}
                onChange={(e) => setFormUrl(e.target.value)}
                placeholder="https://docs.google.com/forms/d/e/.../viewform"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              />
              {isShortlink && (
                <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 leading-relaxed">
                  <strong>Perhatian:</strong> Link pendek{" "}
                  <code className="bg-amber-100 px-1 rounded">forms.gle</code>{" "}
                  sering diblokir oleh Google saat ditampilkan di dalam web.
                  Buka link di browser dulu, lalu salin URL panjangnya (
                  <code className="bg-amber-100 px-1 rounded">
                    docs.google.com/forms/...
                  </code>
                  ).
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Token Soal (Opsional)
                </label>
                <input
                  type="text"
                  value={formToken}
                  onChange={(e) => setFormToken(e.target.value)}
                  placeholder="Contoh: UJIAN26"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  PIN Buka Kunci (Default: 123456)
                </label>
                <input
                  type="password"
                  value={unlockPin}
                  onChange={(e) => setUnlockPin(e.target.value)}
                  placeholder="123456"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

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

            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-indigo-200 transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              Mulai Ujian & Kunci Layar Penuh
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
