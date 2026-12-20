const Spinner = ({ label = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted dark:text-on-dark-soft">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-hairline border-t-primary dark:border-surface-dark-elevated dark:border-t-primary" />
      <p className="text-sm">{label}</p>
    </div>
  );
};

export default Spinner;
