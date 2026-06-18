import { useToast } from "../context/ToastContext";

export default function ToastContainer() {
  const { toasts } = useToast();

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast toast--${toast.type} toast--visible`}
          role="alert"
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
