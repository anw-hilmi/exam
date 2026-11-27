import { useState } from 'react';
import { Link2, Check, Copy } from 'lucide-react';
import QrCodeDisplay from './QrCodeDisplay';
import { normalizeGoogleFormUrl, copyToClipboard } from '../utils/examHelpers';

export default function ProctorGenerator({ qrLibReady, onLogout, showToast }) {
  const [rawUrl, setRawUrl] = useState('');
  const [token, setToken] = useState('');
  const [pin, setPin] = useState('123456');
  const [generatedData, setGeneratedData] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!rawUrl.trim()) {
      showToast('Masukkan Link Google Form terlebih dahulu.', 'error');
      return;
    }

    const formattedUrl = normalizeGoogleFormUrl(rawUrl);
    if (!formattedUrl) {
      showToast('Link Google Form tidak valid.', 'error');
      return;
    }

    const activePin = pin.trim() || '123456';
    const activeToken = token.trim();

    const examPayload = JSON.stringify({
      type: 'EXAM_START',
      url: formattedUrl,
      token: activeToken,
      pin: activePin,
    });

    const unlockPayload = JSON.stringify({
      type: 'EXAM_UNLOCK',
      pin: activePin,
    });

    const encodedConfig = btoa(
      encodeURIComponent(
        JSON.stringify({
          url: formattedUrl,
          token: activeToken,
          pin: activePin,
        })
      )
    );

    const cleanPath = window.location.pathname.replace(/\/pengawas\/?$/, '/');
    const studentBaseUrl = `${window.location.origin}${cleanPath}`;

    setGeneratedData({
      examPayload,
      unlockPayload,
      shareableLink: `${studentBaseUrl}#exam=${encodedConfig}`,
    });

    showToast('QR Code Ujian & QR Buka Kunci berhasil dibuat!', 'success');
  };

  const handleCopyShareLink = () => {
    if (!generatedData?.shareableLink) return;
    copyToClipboard(generatedData.shareableLink).then(() => {
      setCopiedLink(true);
      showToast('Tautan langsung berhasil disalin!', 'success');
      setTimeout(() => setCopiedLink(false), 2500);
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Generator QR & Tautan Ujian (Pengawas)
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Masukkan link Google Form kelas Anda untuk membuat QR Code Ujian dan QR Buka Kunci
              secara otomatis.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="self-start sm:self-center px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold text-slate-600 transition-all shrink-0"
          >
            Kunci Portal
          </button>
        </div>

        <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Link Google Form Asli
            </label>
            <input
              type="url"
              value={rawUrl}
              onChange={(e) => setRawUrl(e.target.value)}
              placeholder="https://docs.google.com/forms/d/e/.../viewform"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Token Google Form (Opsional)
            </label>
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Misal: UJIAN26"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              PIN Buka Kunci Pengawas
            </label>
            <input
              type="text"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Misal: 123456"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-all"
            >
              Buat QR & Link
            </button>
          </div>
        </form>

        {generatedData && (
          <div className="pt-5 border-t border-slate-100 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
                  1. QR MASUK UJIAN
                </span>
                <p className="text-xs text-slate-500">
                  Tampilkan di layar kelas untuk dipindai oleh peserta ujian.
                </p>
                <QrCodeDisplay
                  value={generatedData.examPayload}
                  darkColor="#0f172a"
                  filename="QR-Masuk-Ujian.png"
                  qrLibReady={qrLibReady}
                  buttonColorClass="text-indigo-600 hover:text-indigo-800"
                />
              </div>

              <div className="p-5 rounded-2xl bg-rose-50/60 border border-rose-200 text-center space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                  2. QR BUKA KUNCI (PENGAWAS)
                </span>
                <p className="text-xs text-slate-600">
                  Simpan di HP pengawas. Dipindai jika layar peserta terkunci.
                </p>
                <QrCodeDisplay
                  value={generatedData.unlockPayload}
                  darkColor="#881337"
                  filename="QR-Buka-Kunci-Pengawas.png"
                  qrLibReady={qrLibReady}
                  buttonColorClass="text-rose-600 hover:text-rose-800"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
              <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <Link2 className="w-4 h-4" />
                Atau Bagikan Link Langsung ke Peserta (Tanpa Perlu Kamera):
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={generatedData.shareableLink}
                  className="flex-1 px-3 py-2 rounded-lg bg-white border border-emerald-300 text-xs text-slate-700 select-all"
                />
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0 inline-flex items-center gap-1.5"
                >
                  {copiedLink ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedLink ? 'Tersalin' : 'Salin Link'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}