import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-[#00B074] text-white hover:bg-[#009662] shadow-sm shadow-[#00B074]/20 focus-visible:ring-[#00B074]',
  secondary:
    'bg-[#00B074]/12 text-[#00B074] hover:bg-[#00B074]/20 dark:bg-[#00B074]/20 dark:hover:bg-[#00B074]/30 focus-visible:ring-[#00B074]',
  outline:
    'border border-slate-200 bg-white text-[#464255] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 focus-visible:ring-slate-400',
  danger:
    'bg-[#FF5B5B] text-white hover:bg-[#e14949] shadow-sm shadow-[#FF5B5B]/20 focus-visible:ring-[#FF5B5B]',
  ghost:
    'text-[#464255] hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 focus-visible:ring-slate-400',
}

const SIZES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-5 text-base rounded-xl gap-2',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}
