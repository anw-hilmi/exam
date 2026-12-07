import { useState, useEffect } from "react";
import {
  Link2,
  Check,
  Copy,
  QrCode,
  AlertTriangle,
  X,
  Users,
} from "lucide-react";
import { ref, onValue } from "firebase/database";
import {
  db1,
  db2,
  FIREBASE_1_CLASSES,
  FIREBASE_2_CLASSES,
  ALL_CLASSES,
} from "../utils/firebase";
import QrCodeDisplay from "./QrCodeDisplay";
import { normalizeGoogleFormUrl, copyToClipboard } from "../utils/examHelpers";

const PROCTOR_DRAFT_KEY = "examguard_proctor_draft_url_v1";

export default function ProctorGenerator({ onLogout, showToast }) {
  const [rawUrl, setRawUrl] = useState(() => {
    try {
      return localStorage.getItem(PROCTOR_DRAFT_KEY) || "";
    } catch {
      return "";
    }
  });
  const [generatedData, setGeneratedData] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [classStats, setClassStats] = useState({});

  // Simpan otomatis draf URL Google Form ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PROCTOR_DRAFT_KEY, rawUrl);
    } catch {
      // Abaikan
    }
  }, [rawUrl]);

  useEffect(() => {
    const parseStats = (data, classList) => {
      const result = {};
      classList.forEach((cls) => {
        const students = data[cls] ? Object.values(data[cls]) : [];
        const locked = students.filter((s) => s.status === "locked").length;
        result[cls] = {
          total: students.length,
          locked,
        };
      });
      return result;
    };

    const unsub1 = onValue(ref(db1, "active_students"), (snapshot) => {
      const data = snapshot.val() || {};
      setClassStats((prev) => ({
        ...prev,
        ...parseStats(data, FIREBASE_1_CLASSES),
      }));
    });

    const unsub2 = onValue(ref(db2, "active_students"), (snapshot) => {
      const data = snapshot.val() || {};
      setClassStats((prev) => ({
        ...prev,
        ...parseStats(data, FIREBASE_2_CLASSES),
      }));
    });

    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  const totalActive = Object.values(classStats).reduce(
    (sum, item) => sum + (item?.total || 0),
    0,
  );
  const totalLocked = Object.values(classStats).reduce(
    (sum, item) => sum + (item?.locked || 0),
    0,
  );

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

  const handleClearInput = () => {
    setRawUrl("");
    setGeneratedData(null);
    try {
      localStorage.removeItem(PROCTOR_DRAFT_KEY);
    } catch {
      // Abaikan
    }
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
    <div className="max-w-2xl mx-auto space-y-5 sm:space-y-6">
      {/* Monitoring Peserta */}
      <div className="bg-surface rounded-2xl border border-cream-200 shadow-sm p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Users className="w-5 h-5 text-cream-700 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-cream-900 truncate">
              Monitoring Peserta Aktif
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {totalLocked > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                Terkunci: {totalLocked}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              Online: {totalActive} Siswa
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
          {ALL_CLASSES.map((cls) => {
            const stat = classStats[cls] || { total: 0, locked: 0 };
            return (
              <div
                key={cls}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                  stat.locked > 0
                    ? "bg-rose-50/70 border-rose-200"
                    : "bg-cream-50 border-cream-200"
                }`}
              >
                <div className="min-w-0">
                  <span className="text-xs font-bold text-cream-800 block truncate">
                    Ruangan {cls}
                  </span>
                  {stat.locked > 0 ? (
                    <span className="text-[11px] font-semibold text-rose-600 block">
                      {stat.locked} Terkunci
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500 block">
                      Aman
                    </span>
                  )}
                </div>
                <span className="text-base font-extrabold text-cream-900 shrink-0">
                  {stat.total}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Generator QR */}
      <div className="bg-surface rounded-2xl border border-cream-200 shadow-sm p-4 sm:p-6 space-y-5 sm:space-y-6">
        <div className="flex items-start sm:items-center justify-between gap-3 pb-4 border-b border-cream-100">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-cream-900">
              Generator QR & Tautan Ujian
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
              Tempel link Google Form untuk membuat QR Masuk Ujian.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl border border-cream-200 bg-cream-50 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold text-cream-800 transition-all shrink-0"
          >
            Kunci Portal
          </button>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label
              htmlFor="google-form-url"
              className="block text-xs font-semibold text-cream-800 uppercase tracking-wider mb-1.5"
            >
              Link Google Form Asli <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                id="google-form-url"
                type="text"
                value={rawUrl}
                onChange={(e) => setRawUrl(e.target.value)}
                placeholder="https://docs.google.com/forms/d/e/.../viewform"
                className="w-full pl-3.5 pr-10 py-3 rounded-xl border border-cream-200 bg-cream-50/50 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-cream-600 focus:bg-surface transition-all"
              />
              {rawUrl && (
                <button
                  type="button"
                  onClick={handleClearInput}
                  title="Hapus Link"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-cream-600 hover:text-cream-900"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {isShortlink && (
              <div className="mt-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2 leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Gunakan URL panjang (
                  <code className="bg-amber-100 px-1 rounded break-all">
                    docs.google.com/forms/...
                  </code>
                  ), bukan link pendek{" "}
                  <code className="bg-amber-100 px-1 rounded">forms.gle</code>.
                </span>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-5 rounded-xl bg-cream-700 hover:bg-cream-800 active:scale-[0.99] text-white font-bold text-xs sm:text-sm shadow-sm shadow-cream-200 transition-all flex items-center justify-center gap-2"
          >
            <QrCode className="w-4 h-4 shrink-0" />
            <span>Buat QR & Link Ujian</span>
          </button>
        </form>

        {generatedData && (
          <div className="pt-5 border-t border-cream-100 space-y-5">
            <div className="p-5 sm:p-6 rounded-2xl bg-cream-50 border border-cream-200 text-center space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-cream-100 border border-cream-200 text-cream-800 text-xs font-bold tracking-wide">
                QR CODE UJIAN
              </span>
              <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                Tampilkan di layar kelas untuk dipindai HP peserta.
              </p>
              <QrCodeDisplay
                value={generatedData.examPayload}
                darkColor="#3d2814"
                filename="QR-Ujian.png"
                buttonColorClass="text-cream-700 hover:text-cream-900"
              />
            </div>

            <div className="p-3.5 sm:p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2.5">
              <p className="text-xs font-bold text-emerald-900 flex items-start gap-1.5 leading-snug">
                <Link2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Tautan Langsung Peserta Laptop (Bisa diperpendek via s.id):
                </span>
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  readOnly
                  value={generatedData.shareableLink}
                  className="w-full sm:flex-1 px-3 py-2.5 rounded-lg bg-surface border border-emerald-300 text-xs text-slate-700 select-all"
                />
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0 inline-flex items-center justify-center gap-1.5 transition-all"
                >
                  {copiedLink ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedLink ? "Tersalin" : "Salin Link"}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
