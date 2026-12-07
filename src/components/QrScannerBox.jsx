// === QrScannerBox.jsx ===
import { useEffect, useRef } from "react";

export default function QrScannerBox({
  elementId,
  helperText,
  onScanSuccess,
  onScanError,
  scannerReady,
}) {
  const scannerRef = useRef(null);

  useEffect(() => {
    if (!scannerReady || !window.Html5Qrcode) return;

    let isMounted = true;
    const html5QrCode = new window.Html5Qrcode(elementId);
    scannerRef.current = html5QrCode;

    html5QrCode
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 200, height: 200 } },
        (decodedText) => {
          if (isMounted) {
            onScanSuccess(decodedText);
          }
        },
        () => {},
      )
      .catch(() => {
        if (isMounted && onScanError) {
          onScanError();
        }
      });

    return () => {
      isMounted = false;
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .then(() => scannerRef.current?.clear())
          .catch(() => {});
      }
    };
  }, [elementId, scannerReady, onScanSuccess, onScanError]);

  return (
    <div className="p-2.5 sm:p-3 bg-cream-50 rounded-2xl border border-cream-200 mt-3 shadow-xs">
      <div
        id={elementId}
        className="w-full max-w-xs mx-auto overflow-hidden rounded-xl bg-cream-900 [&_video]:w-full [&_video]:rounded-xl [&_video]:object-cover"
      />
      <p className="text-[11px] sm:text-xs font-medium text-cream-800 text-center mt-2.5 leading-snug">
        {helperText}
      </p>
    </div>
  );
}
