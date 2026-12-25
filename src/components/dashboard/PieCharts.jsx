import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Card, CardDescription, CardHeader, CardTitle } from '../ui'
import { useTheme } from '../../context/ThemeContext'

export default function PieCharts({ items = [] }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  if (!items.length) return null

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Aylana diagrammalar</CardTitle>
          <CardDescription>Asosiy ulush va o'sish ko'rsatkichlari</CardDescription>
        </div>
      </CardHeader>

      <div className="grid flex-1 grid-cols-1 items-center gap-6 sm:grid-cols-3">
        {items.map((item) => {
          const safeValue = Math.max(0, Math.min(100, Number(item.value) || 0))
          const data = [
            { name: item.title, value: safeValue },
            { name: 'Qolgan', value: 100 - safeValue },
          ]
          const trackColor = isDark ? 'rgba(148, 163, 184, 0.2)' : item.trackColor

          return (
            <div key={item.id} className="flex flex-col items-center">
              <div className="relative h-36 w-36 min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={data}
                      dataKey="value"
                      innerRadius={44}
                      outerRadius={62}
                      startAngle={90}
                      endAngle={-270}
                      stroke="none"
                      cornerRadius={6}
                    >
                      <Cell fill={item.color} />
                      <Cell fill={trackColor} />
                    </Pie>
                    <Tooltip
                      wrapperStyle={{ zIndex: 20 }}
                      contentStyle={{
                        borderRadius: '10px',
                        border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                        color: isDark ? '#F1F5F9' : '#464255',
                        fontSize: '12px',
                      }}
                      formatter={(value, name) => [`${value}%`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xl font-bold text-[#464255] dark:text-slate-100">
                  {safeValue}%
                </span>
              </div>
              <div className="mt-2 flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <p className="text-center text-sm font-semibold text-[#464255] dark:text-slate-200">
                  {item.title}
                </p>
              </div>
              {item.subtitle && (
                <p className="mt-0.5 text-center text-xs text-[#A3A3A3] dark:text-slate-400">
                  {item.subtitle}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
