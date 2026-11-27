import { useState } from "react";
import { Link2, Check, Copy, QrCode, AlertTriangle, X } from "lucide-react";
import QrCodeDisplay from "./QrCodeDisplay";
import { normalizeGoogleFormUrl, copyToClipboard } from "../utils/examHelpers";

export default function ProctorGenerator({ onLogout, showToast }) {
  const [rawUrl, setRawUrl] = useState("");
  const [generatedData, setGeneratedData] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const isShortlink = rawUrl.includes("forms.gle");

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!rawUrl.trim()) {
      showToast("Masukkan Link Google Form terlebih dahulu.", "error");
      return;
    }

    const formattedUrl = normalizeGoogleFormUrl(rawUrl);
    if (!formattedUrl) {
      showToast("Link Google Form tidak valid.", "error");
      return;
    }

    const encodedConfig = btoa(
      encodeURIComponent(
        JSON.stringify({
          url: formattedUrl,
        }),
      ),
    );

    const cleanPath = window.location.pathname.replace(/\/pengawas\/?$/, "/");
    const studentBaseUrl = `${window.location.origin}${cleanPath}`;
    const shareableLink = `${studentBaseUrl}#exam=${encodedConfig}`;

    setGeneratedData({
      examPayload: shareableLink,
      shareableLink,
    });

    showToast("QR Code & Tautan Ujian berhasil dibuat!", "success");
  };

  const handleCopyShareLink = () => {
    if (!generatedData?.shareableLink) return;
    copyToClipboard(generatedData.shareableLink).then(() => {
      setCopiedLink(true);
      showToast("Tautan langsung berhasil disalin!", "success");
      setTimeout(() => setCopiedLink(false), 2500);
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Generator QR & Tautan Ujian
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Tempel link Google Form untuk membuat QR Masuk Ujian.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="self-start sm:self-center px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold text-slate-600 transition-all shrink-0"
          >
            Kunci Portal
          </button>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Link Google Form Asli <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={rawUrl}
                onChange={(e) => setRawUrl(e.target.value)}
                placeholder="https://docs.google.com/forms/d/e/.../viewform"
                className="w-full pl-4 pr-10 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
              {rawUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setRawUrl("");
                    setGeneratedData(null);
                  }}
                  title="Hapus Link"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {isShortlink && (
              <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2 leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Gunakan URL panjang (
                  <code className="bg-amber-100 px-1 rounded">
                    docs.google.com/forms/...
                  </code>
                  ), bukan link pendek{" "}
                  <code className="bg-amber-100 px-1 rounded">forms.gle</code>,
                  agar tidak diblokir saat ditampilkan di layar ujian.
                </span>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold text-sm shadow-sm shadow-indigo-200 transition-all flex items-center justify-center gap-2"
          >
            <QrCode className="w-4 h-4" />
            Buat QR & Link Ujian
          </button>
        </form>

        {generatedData && (
          <div className="pt-6 border-t border-slate-100 space-y-6">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/90 text-center space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold tracking-wide">
                QR CODE UJIAN
              </span>
              <p className="text-xs text-slate-500">
                Tampilkan di layar kelas untuk dipindai HP peserta (masuk maupun
                buka kunci).
              </p>
              <QrCodeDisplay
                value={generatedData.examPayload}
                darkColor="#0f172a"
                filename="QR-Ujian.png"
                buttonColorClass="text-indigo-600 hover:text-indigo-800"
              />
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
              <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <Link2 className="w-4 h-4 shrink-0" />
                Tautan Langsung untuk Peserta Laptop (Bisa Diperpendek via
                s.id):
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
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0 inline-flex items-center gap-1.5 transition-all"
                >
                  {copiedLink ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedLink ? "Tersalin" : "Salin Link"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
