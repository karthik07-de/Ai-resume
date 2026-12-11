import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ResumeHistoryItem } from '../../types/resume'

export function ScoreTrendChart({
  items,
  height = 280,
}: {
  items: ResumeHistoryItem[]
  height?: number
}) {
  const data = [...items].reverse().map((item, index) => ({
    revision: `Resume ${index + 1}`,
    score: item.score,
  }))

  return (
    <div style={{ width: '100%', height }} aria-label="Line chart of your saved resume analysis scores">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="revision"
            tick={{ fontSize: 12, fill: '#64748B' }}
            axisLine={{ stroke: '#E2E8F0' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 10,
              border: '1px solid #E2E8F0',
              boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
              fontSize: 13,
            }}
            formatter={(value) => [`${Number(value ?? 0)}/100` as string]}
          />
          <Line
            type="monotone"
            dataKey="score"
            name="Your score"
            stroke="#4F46E5"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#4F46E5' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
