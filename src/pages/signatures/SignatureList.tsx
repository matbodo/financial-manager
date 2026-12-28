import type { Signature, PaginationMeta } from '../../types';
import { FaTrash } from 'react-icons/fa';
import { formatCurrency } from '../../utils/formatCurrency';
import { Skeleton } from '../../components/Skeleton';

interface SignatureListProps {
    signatures: Signature[];
    meta: PaginationMeta | null;
    page: number;
    isLoading: boolean;
    onPageChange: (nextPage: number) => void;
    onDelete: (signature: Signature) => void;
}

export function SignatureList({
    signatures,
    meta,
    page,
    isLoading,
    onPageChange,
    onDelete,
}: SignatureListProps) {
    if (isLoading) {
        return (
            <div className="mt-8 flex w-full flex-col gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div
                        key={i}
                        className="w-full rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm"
                    >
                        <div className="flex min-h-20 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-2">
                                <Skeleton className="h-3 w-28" />
                                <Skeleton className="h-7 w-48" />
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <Skeleton className="h-10 w-40 rounded-lg" />
                                <Skeleton className="h-10 w-40 rounded-lg" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (signatures.length === 0) {
        return (
            <div className="mt-8 w-full rounded-2xl border border-emerald-800 bg-emerald-900/50 p-8 text-center text-emerald-100">
                Nenhuma assinatura cadastrada ainda.
            </div>
        );
    }

    return (
        <>
            <div className="mt-8 flex w-full flex-col gap-4">
                {signatures.map((signature) => (
                    <div
                        key={signature.id}
                        className="relative w-full rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                    >
                        <button
                            type="button"
                            aria-label={`Excluir ${signature.name}`}
                            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-red-700 transition hover:bg-red-100"
                            onClick={() => onDelete(signature)}
                        >
                            <FaTrash className="text-base" />
                        </button>
                        <div className="flex min-h-20 flex-col gap-4 pr-12 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p
                                    className={`text-xs font-bold uppercase tracking-wide ${
                                        signature.active ? 'text-emerald-700' : 'text-gray-500'
                                    }`}
                                >
                                    {signature.active ? 'Assinatura ativa' : 'Assinatura inativa'}
                                </p>
                                <h2 className="mt-1 text-2xl font-bold text-gray-950">
                                    {signature.name}
                                </h2>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <div className="inline-flex min-w-40 justify-center rounded-lg bg-emerald-900 px-4 py-2 text-lg font-bold text-emerald-50">
                                    {signature.billing_day
                                        ? `${signature.billing_day}º dia do mês`
                                        : 'Sem dia definido'}
                                </div>
                                <div className="inline-flex min-w-40 justify-center rounded-lg bg-emerald-900 px-4 py-2 text-lg font-bold text-emerald-50">
                                    {formatCurrency(signature.value)}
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