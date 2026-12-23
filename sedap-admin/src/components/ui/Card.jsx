export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:bg-slate-800/95 dark:shadow-none dark:ring-1 dark:ring-slate-700/70 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`mb-4 flex flex-wrap items-center justify-between gap-3 ${className}`}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={`text-lg font-bold text-[#464255] dark:text-slate-100 ${className}`}>
      {children}
    </h3>
  )
}

export function CardDescription({ children, className = '' }) {
  return (
    <p className={`text-sm text-[#A3A3A3] dark:text-slate-400 ${className}`}>
      {children}
    </p>
  )
}

export function CardContent({ children, className = '' }) {
  return <div className={className}>{children}</div>
}

export default Card
