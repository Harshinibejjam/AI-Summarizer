import { AlertIcon, CloseIcon } from './Icons.jsx';

/** Dismissible red alert for API/processing errors. */
export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div role="alert" className="animate-fade-up flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
      <AlertIcon className="mt-0.5 shrink-0" />
      <p className="flex-1 text-sm leading-relaxed">{message}</p>
      {onDismiss && (
        <button onClick={onDismiss} aria-label="Dismiss error" className="shrink-0 rounded-md p-1 hover:bg-red-100">
          <CloseIcon size={16} />
        </button>
      )}
    </div>
  );
}
