import { Card, CardContent, CardDescription, CardHeader, CardTitle, StatusBadge } from './ui'

export default function PagePlaceholder({
  title,
  description,
  permission,
  assignee,
  filePath,
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#464255] dark:text-white">
            {title}
          </h1>
          <p className="mt-1 text-sm text-[#A3A3A3] dark:text-slate-400">
            {description}
          </p>
        </div>
        {assignee && <StatusBadge tone="info" label={`Mas'ul: ${assignee}`} />}
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Sahifa tayyorlanmoqda</CardTitle>
            <CardDescription>
              Loyiha karkasi tayyor. Ushbu sahifa tez orada to‘liq funksional ko‘rinishga keltiriladi.
            </CardDescription>
          </div>
          {permission && <StatusBadge tone="primary" label={permission} />}
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-sm text-[#464255] dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300">
            Fayl manzili:{' '}
            <code className="rounded bg-white px-2 py-0.5 font-mono text-xs text-[#00B074] dark:bg-slate-800">
              {filePath}
            </code>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
