const styles = {
  info: "border-brand/20 dark:border-brand-light/20 bg-brand-soft dark:bg-brand/30 text-slate-700 dark:text-slate-300",
  warning:
    "border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200",
};

export default function Callout({ type = "info", title, children }) {
  return (
    <div
      className={`my-6 rounded-xl border px-5 py-4 text-sm leading-6 ${styles[type]}`}
    >
      {title && <p className="mt-0 mb-1 font-semibold">{title}</p>}
      <div className="[&>p]:my-1">{children}</div>
    </div>
  );
}
