// === QrCodeDisplay.jsx ===
import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download } from "lucide-react";

export default function QrCodeDisplay({
  value,
  darkColor,
  filename,
  buttonColorClass,
}) {
  const containerRef = useRef(null);

  const handleDownload = () => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (!canvas) return;

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = filename || "QRCode.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!value) return null;

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="bg-surface p-3 rounded-xl inline-block border border-cream-200 shadow-xs max-w-full"
      >
        <QRCodeCanvas
          value={value}
          size={180}
          fgColor={darkColor || "#3d2814"}
          bgColor="#ffffff"
          level="L"
          className="mx-auto rounded-lg max-w-full h-auto"
        />
      </div>
      <div>
        <button
          type="button"
          onClick={handleDownload}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold underline transition-colors ${
            buttonColorClass || "text-cream-700 hover:text-cream-900"
          }`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Simpan Gambar QR</span>
        </button>
      </div>
    </div>
  );
}
