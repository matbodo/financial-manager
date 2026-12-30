import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
} from 'recharts';
import { formatCurrency } from '../../utils/formatCurrency';
import { Skeleton } from '../../components/Skeleton';
import type { CategoriesSummaryResponse } from '../../types';

interface CategoriesChartProps {
    data: CategoriesSummaryResponse | null;
    isLoading: boolean;
}

export function CategoriesChart({ data, isLoading }: CategoriesChartProps) {
    const slices = data?.data ?? [];

    return (
        <div className="flex flex-col rounded-2xl border border-emerald-800 bg-emerald-900 p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">
                        Distribuição
                    </p>
                    <h3 className="text-lg font-bold text-white">Gastos por categoria</h3>
                </div>
                {!isLoading && data && (
                    <span className="rounded-lg bg-emerald-950 px-3 py-1.5 text-sm font-bold text-emerald-200">
                        {formatCurrency(data.total)}
                    </span>
                )}
            </div>

            {isLoading ? (
                <div className="flex h-64 items-center justify-center">
                    <Skeleton className="h-44 w-44 rounded-full bg-emerald-700/50" />
                </div>
            ) : slices.length === 0 || data?.total === 0 ? (
                <div className="flex h-64 items-center justify-center text-sm text-emerald-200/80">
                    Nenhum gasto registrado neste período.
                </div>
            ) : (
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                    <div className="h-56 w-full sm:w-1/2">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={slices}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius="58%"
                                    outerRadius="85%"
                                    paddingAngle={slices.length > 1 ? 3 : 0}
                                    stroke="none"
                                >
                                    {slices.map((slice, index) => (
                                        <Cell
                                            key={slice.categoryId ?? `uncategorized-${index}`}
                                            fill={slice.color || '#9ca3af'}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) => formatCurrency(Number(value))}
                                    contentStyle={{
                                        backgroundColor: '#022c22',
                                        borderColor: '#065f46',
                                        borderRadius: '0.75rem',
                                        color: '#ecfdf5',
                                    }}
                                    itemStyle={{ color: '#ecfdf5' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <ul className="w-full space-y-2 sm:w-1/2">
                        {slices.map((slice, index) => (
                            <li
                                key={slice.categoryId ?? `legend-${index}`}
                                className="flex items-center justify-between gap-3 rounded-xl bg-emerald-950/60 px-3 py-2 text-sm"
                            >
                                <div className="flex items-center gap-2 truncate">
                                    <span
                                        className="h-3 w-3 shrink-0 rounded-full"
                                        style={{ backgroundColor: slice.color || '#9ca3af' }}
                                    />
                                    <span className="truncate font-medium text-emerald-50">
                                        {slice.name}
                                    </span>
                                </div>
                                <div className="shrink-0 text-right">
                                    <span className="block font-bold text-white">
                                        {slice.percentage.toFixed(0)}%
                                    </span>
                                    <span className="block text-xs text-emerald-200/80">
                                        {formatCurrency(slice.value)}
                                    </span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}