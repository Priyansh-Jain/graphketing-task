/**
 * Shown when a list has nothing in it.
 * @param {{ icon: React.ComponentType, title: string, description?: string, action?: React.ReactNode }} props
 */
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      {Icon && <Icon className="h-10 w-10 text-slate-400" aria-hidden="true" />}
      <h2 className="mt-3 text-base font-semibold text-slate-900">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-600">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
