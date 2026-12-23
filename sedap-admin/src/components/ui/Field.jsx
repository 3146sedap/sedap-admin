import { forwardRef } from 'react'

const Field = forwardRef(function Field(
  {
    label,
    error,
    hint,
    id,
    icon: Icon,
    rightElement,
    className = '',
    children,
    ...props
  },
  ref
) {
  const inputId = id || props.name

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-semibold text-[#464255] dark:text-slate-200"
        >
          {label}
        </label>
      )}

      {children ? (
        children
      ) : (
        <div className="relative">
          {Icon && (
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#A3A3A3]">
              <Icon className="h-4 w-4" />
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`w-full rounded-xl border bg-white py-2.5 text-sm text-[#464255] placeholder-[#A3A3A3] transition focus:outline-none focus:ring-2 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder-slate-500 ${
              Icon ? 'pl-10' : 'pl-3.5'
            } ${rightElement ? 'pr-10' : 'pr-3.5'} ${
              error
                ? 'border-[#FF5B5B] focus:border-[#FF5B5B] focus:ring-[#FF5B5B]/20'
                : 'border-slate-200 focus:border-[#00B074] focus:ring-[#00B074]/20 dark:border-slate-700'
            }`}
            {...props}
          />
          {rightElement && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              {rightElement}
            </div>
          )}
        </div>
      )}

      {error ? (
        <p className="text-xs font-medium text-[#FF5B5B]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#A3A3A3] dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  )
})

export default Field
