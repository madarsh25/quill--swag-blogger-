import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const styles = {
  error:
    'border-error/30 bg-error/10 text-error dark:bg-error/15',
  success:
    'border-success/30 bg-success/10 text-ink dark:text-success',
  info:
    'border-hairline bg-surface-soft text-body dark:border-surface-dark-elevated dark:bg-surface-dark-elevated dark:text-on-dark',
};

const icons = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

const Alert = ({ type = 'info', message, className = '' }) => {
  if (!message) return null;
  const Icon = icons[type] || Info;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-md border px-4 py-3 text-sm ${styles[type]} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
};

export default Alert;
