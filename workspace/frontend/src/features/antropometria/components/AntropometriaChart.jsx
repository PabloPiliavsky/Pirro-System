// Anchored to REQ-ANT-006, REQ-ANT-007, REQ-ANT-009
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { TrendingUp } from 'lucide-react'
import { VStack } from '@/components/ui/VStack'

export function AntropometriaChart({ dataAsc = [], showImc = true }) {
  if (!dataAsc || dataAsc.length === 0) {
    return (
      <VStack
        align="center"
        justify="center"
        className="rounded-xl border border-border bg-card/70 p-6 text-center gap-1.5"
      >
        <TrendingUp className="size-6 text-muted-foreground" />
        <span className="text-xs font-semibold text-muted-foreground">
          Sin mediciones antropométricas registradas aún
        </span>
      </VStack>
    )
  }

  return (
    <div
      data-testid="antropometria-chart"
      data-show-imc={String(showImc)}
      className="w-full h-56 rounded-xl border border-border bg-card/80 p-3"
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={190}>
        <LineChart data={dataAsc} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
          <CartesianGrid yAxisId="peso" strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="fecha_label" stroke="var(--muted-foreground)" tick={{ fontSize: 11 }} />
          <YAxis
            yAxisId="peso"
            stroke="#00ADB5"
            tick={{ fontSize: 11 }}
            domain={['auto', 'auto']}
            unit=" kg"
          />
          {showImc && (
            <YAxis
              yAxisId="imc"
              orientation="right"
              stroke="#10b981"
              tick={{ fontSize: 11 }}
              domain={['auto', 'auto']}
            />
          )}
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--border)',
              borderRadius: '0.75rem',
              fontSize: '12px',
              color: 'var(--foreground)',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          <Line
            yAxisId="peso"
            type="monotone"
            dataKey="peso_kg"
            name="Peso (kg)"
            stroke="#00ADB5"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#00ADB5' }}
            activeDot={{ r: 6 }}
          />
          {showImc && (
            <Line
              yAxisId="imc"
              type="monotone"
              dataKey="imc"
              name="IMC"
              stroke="#10b981"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={{ r: 3.5, fill: '#10b981' }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
