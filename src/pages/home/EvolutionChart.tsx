import {
    ResponsiveContainer,
    ComposedChart,
    Bar,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from 'recharts';
import { formatCurrency } from '../../utils/formatCurrency';
import { Skeleton } from '../../components/Skeleton';
import type { EvolutionSummaryResponse } from '../../types';

interface EvolutionChartProps {
    data: EvolutionSummaryResponse | null;
    isLoading: boolean;
}

export function EvolutionChart({ data, isLoading }: EvolutionChartProps) {
    const points = data?.data ?? [];

    return (
        <div className="flex flex-col rounded-2xl border border-emerald-800 bg-emerald-900 p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">
                        Últimos 6 meses
                    </p>
                    <h3 className="text-lg font-bold text-white">Evolução financeira</h3>
                </div>
                {!isLoading && data && (
                    <div className="flex gap-2 text-xs">
                        <span className="rounded-lg bg-emerald-950 px-2.5 py-1.5 font-semibold text-emerald-200">
                            Patrimônio: {formatCurrency(data.currentPatrimony)}
                        </span>
                        <span
                            className={`rounded-lg bg-emerald-950 px-2.5 py-1.5 font-semibold ${
                                data.periodGrowth >= 0 ? 'text-emerald-400' : 'text-red-400'
                            }`}
                        >
                            {data.periodGrowth >= 0 ? '+' : ''}
                            {formatCurrency(data.periodGrowth)}
                        </span>
                    </div>
                )}
            </div>

            {isLoading ? (
                <div className="flex h-64 items-center justify-center">
                    <Skeleton className="h-52 w-full rounded-xl bg-emerald-700/50" />
                </div>
            ) : points.length === 0 ? (
                <div className="flex h-64 items-center justify-center text-sm text-emerald-200/80">
                    Sem dados de evolução para este período.
                </div>
            ) : (
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                            data={points}
                            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#065f46" />
                            <XAxis
                                dataKey="label"
                                stroke="#a7f3d0"
                                tick={{ fill: '#d1fae5', fontSize: 12 }}
                            />
                            <YAxis
                                stroke="#a7f3d0"
                                tick={{ fill: '#d1fae5', fontSize: 12 }}
                            />
                            <Tooltip
                                formatter={(value, name) => [
                                    formatCurrency(Number(value)),
                                    String(name),
                                ]}
                                contentStyle={{
                                    backgroundColor: '#022c22',
                                    borderColor: '#065f46',
                                    borderRadius: '0.75rem',
                                    color: '#ecfdf5',
                                }}
                            />
                            <Legend wrapperStyle={{ fontSize: 12, color: '#d1fae5' }} />
                            <Bar
                                dataKey="expenses"
                                name="Gastos"
                                fill="#f87171"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={28}
                            />
                            <Bar
                                dataKey="invested"
                                name="Investido"
                                fill="#34d399"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={28}
                            />
                            <Line
                                type="monotone"
                                dataKey="accumulatedPatrimony"
                                name="Patrimônio acumulado"
                                stroke="#fbbf24"
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: '#fbbf24' }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}