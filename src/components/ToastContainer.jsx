// === ToastContainer.jsx ===
import { CheckCircle2, XCircle, Info } from "lucide-react";

export default function ToastContainer({ toasts }) {
  const styles = {
    success: "bg-emerald-600 text-white border-emerald-500",
    error: "bg-rose-600 text-white border-rose-500",
    info: "bg-cream-800 text-cream-50 border-cream-700",
  };

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 shrink-0" />,
    error: <XCircle className="w-4 h-4 shrink-0" />,
    info: <Info className="w-4 h-4 shrink-0" />,
  };

  return (
    <div className="fixed top-3 left-3 right-3 sm:left-auto sm:top-4 sm:right-4 z-9999 flex flex-col gap-2 sm:max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl shadow-lg border text-xs font-medium leading-snug flex items-center gap-2.5 transition-all duration-300 ${
            styles[toast.type] || styles.info
          }`}
        >
          {icons[toast.type] || icons.info}
          <span className="break-words">{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
