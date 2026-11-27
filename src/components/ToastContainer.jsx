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
    <div className="fixed top-4 right-4 z-9999 flex flex-col gap-2 max-w-xs sm:max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-4 py-3 rounded-xl shadow-lg border text-xs font-medium leading-snug flex items-center gap-2.5 transition-all duration-300 ${
            styles[toast.type] || styles.info
          }`}
        >
          {icons[toast.type] || icons.info}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
