import { getStatusMeta } from '../../lib/format'

const TONE_CLASSES = {
  success: 'bg-[#00B074]/12 text-[#00B074] dark:bg-[#00B074]/20',
  primary: 'bg-[#00B074]/12 text-[#00B074] dark:bg-[#00B074]/20',
  info: 'bg-[#2D9CDB]/12 text-[#2D9CDB] dark:bg-[#2D9CDB]/20',
  warning: 'bg-[#F7C604]/18 text-[#9A7A00] dark:bg-[#F7C604]/20 dark:text-[#F7C604]',
  danger: 'bg-[#FF5B5B]/12 text-[#FF5B5B] dark:bg-[#FF5B5B]/20',
  neutral: 'bg-slate-100 text-[#464255] dark:bg-slate-700 dark:text-slate-200',
}

export default function StatusBadge({ status, label, tone, className = '' }) {
  const meta = getStatusMeta(status)
  const resolvedLabel = label || meta.label
  const resolvedTone = tone || meta.tone

  return (
    <span
      className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${TONE_CLASSES[resolvedTone] || TONE_CLASSES.neutral} ${className}`}
    >
      {resolvedLabel}
    </span>
  )
}
