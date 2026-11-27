import { useEffect, useRef } from 'react';
import { Download } from 'lucide-react';

export default function QrCodeDisplay({
  value,
  darkColor,
  filename,
  qrLibReady,
  buttonColorClass,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!qrLibReady || !value || !containerRef.current || !window.QRCode) return;

    containerRef.current.innerHTML = '';
    new window.QRCode(containerRef.current, {
      text: value,
      width: 180,
      height: 180,
      colorDark: darkColor || '#0f172a',
      colorLight: '#ffffff',
      correctLevel: window.QRCode.CorrectLevel.M,
    });
  }, [value, darkColor, qrLibReady]);

  const handleDownload = () => {
    if (!containerRef.current) return;
    const canvas = containerRef.current.querySelector('canvas');
    const img = containerRef.current.querySelector('img');

    let dataUrl = '';
    if (canvas) {
      dataUrl = canvas.toDataURL('image/png');
    } else if (img && img.src) {
      dataUrl = img.src;
    }

    if (dataUrl) {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = filename || 'QRCode.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-2.5">
      <div
        ref={containerRef}
        className="bg-white p-3 rounded-xl inline-block border border-slate-200 shadow-xs [&_img]:mx-auto [&_img]:rounded-lg [&_canvas]:mx-auto [&_canvas]:rounded-lg"
      />
      <div>
        <button
          type="button"
          onClick={handleDownload}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold underline ${
            buttonColorClass || 'text-indigo-600 hover:text-indigo-800'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          Simpan Gambar QR
        </button>
      </div>
    </div>
  );
}