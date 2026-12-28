import type { Investment, PaginationMeta } from '../../types';
import { FaTrash } from 'react-icons/fa';
import { formatCurrency } from '../../utils/formatCurrency';
import { Skeleton } from '../../components/Skeleton';

const formatDate = (date?: string | null) => {
    if (!date) return '--/--/----';
    return String(date).split('T')[0].split('-').reverse().join('/');
};

interface InvestmentListProps {
    investments: Investment[];
    meta: PaginationMeta | null;
    page: number;
    isLoading: boolean;
    onPageChange: (nextPage: number) => void;
    onDelete: (investment: Investment) => void;
}

export function InvestmentList({
    investments,
    meta,
    page,
    isLoading,
    onPageChange,
    onDelete,
}: InvestmentListProps) {
    if (isLoading) {
        return (
            <div className="mt-8 flex w-full flex-col gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div
                        key={i}
                        className="w-full rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm"
                    >
                        <div className="flex min-h-24 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-2">
                                <Skeleton className="h-3 w-28" />
                                <Skeleton className="h-7 w-48" />
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <Skeleton className="h-11 w-32 rounded-xl" />
                                <Skeleton className="h-11 w-32 rounded-xl" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (investments.length === 0) {
        return (
            <div className="mt-8 w-full rounded-2xl border border-emerald-800 bg-emerald-900/50 p-8 text-center text-emerald-100">
                Nenhum investimento cadastrado ainda.
            </div>
        );
    }

    return (
        <>
            <div className="mt-8 flex w-full flex-col gap-4">
                {investments.map((investment) => (
                    <div
                        key={investment.id}
                        className="relative w-full rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                    >
                        <button
                            type="button"
                            aria-label={`Excluir ${investment.name}`}
                            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-red-700 transition hover:bg-red-100"
                            onClick={() => onDelete(investment)}
                        >
                            <FaTrash className="text-base" />
                        </button>
                        <div className="flex min-h-24 flex-col gap-4 pr-12 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                                    Investimento ativo
                                </p>
                                <h2 className="mt-1 text-2xl font-bold text-gray-950">
                                    {investment.name}
                                </h2>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <div className="inline-flex min-w-32 justify-center rounded-xl bg-emerald-900 px-4 py-3 text-lg font-bold text-emerald-50">
                                    {formatCurrency(investment.value)}
                                </div>
                                <div className="inline-flex min-w-32 justify-center rounded-xl bg-emerald-900 px-4 py-3 text-lg font-bold text-emerald-50">
                                    {formatDate(investment.date ?? investment.created_at)}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {meta && meta.totalPages > 1 && (
                <div className="mt-6 flex w-full items-center justify-between text-sm text-emerald-100">
                    <span>
                        Página {meta.page} de {meta.totalPages} ({meta.total} registros)
                    </span>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => onPageChange(page - 1)}
                            className="rounded-lg border border-emerald-700 bg-emerald-900 px-3 py-1.5 font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-40"
                        >
                            Anterior
                        </button>
                        <button
                            type="button"
                            disabled={page >= meta.totalPages}
                            onClick={() => onPageChange(page + 1)}
                            className="rounded-lg border border-emerald-700 bg-emerald-900 px-3 py-1.5 font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-40"
                        >
                            Próxima
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}