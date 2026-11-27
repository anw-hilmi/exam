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
    <div className="space-y-2.5">
      <div
        ref={containerRef}
        className="bg-white p-3 rounded-xl inline-block border border-slate-200 shadow-xs"
      >
        <QRCodeCanvas
          value={value}
          size={180}
          fgColor={darkColor || "#0f172a"}
          bgColor="#ffffff"
          level="L"
          className="mx-auto rounded-lg"
        />
      </div>
      <div>
        <button
          type="button"
          onClick={handleDownload}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold underline ${
            buttonColorClass || "text-indigo-600 hover:text-indigo-800"
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          Simpan Gambar QR
        </button>
      </div>
    </div>
  );
}
