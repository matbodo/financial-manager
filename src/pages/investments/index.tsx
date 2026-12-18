import type { Investment, PaginatedResponse, PaginationMeta } from '../../types';
import React, { useState, useEffect, useCallback } from 'react';
import API from '../../services/api';
import { ConfirmDialog } from '../../molecules/confirmDialog';
import { FaTrash, FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const formatCurrency = (value: number | string) => {
    return Number(value).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });
};

const formatDate = (date?: string | null) => {
    if (!date) return '--/--/----';
    return String(date).split('T')[0].split('-').reverse().join('/');
};

export function InvestmentsPage() {
    const [investmentStorage, setInvestmentStorage] = useState<Investment[]>([]);
    const [investmentToDelete, setInvestmentToDelete] = useState<Investment | null>(null);
    const [meta, setMeta] = useState<PaginationMeta | null>(null);
    const [page, setPage] = useState(1);
    const [isPending, setIsPending] = useState(false);
    const [openForm, setOpenForm] = useState(true);
    const [value, setValue] = useState('');
    const [name, setName] = useState('');

    const limit = 10;
    const navigate = useNavigate();

    const totalInvestments = investmentStorage.reduce(
        (total, investment) => total + Number(investment.value || 0),
        0
    );

    const getInvestments = useCallback(async (currentPage = page) => {
        try {
            const response = await API.get<PaginatedResponse<Investment>>('/investimentos', {
                params: { page: currentPage, limit },
            });

            const items = Array.isArray(response.data?.data) ? response.data.data : [];
            setInvestmentStorage(items);
            setMeta(response.data?.meta ?? null);
        } catch (error) {
            console.error('Erro ao buscar investimentos:', error);
            setInvestmentStorage([]);
            setMeta(null);
        }
    }, [page]);

    useEffect(() => {
        getInvestments(page);
    }, [getInvestments, page]);

    const handleAddInvestment = () => {
        setOpenForm(false);
        setName('');
        setValue('');
    };

    const handleSaveInvestment = async (e: React.FormEvent | React.MouseEvent) => {
        e.preventDefault();

        if (!name.trim() || !value) {
            alert('Preencha todos os campos.');
            return;
        }

        try {
            await API.post<Investment>('/investimentos', {
                name: name.trim(),
                value: Number(value),
                date: new Date().toISOString(),
            });

            setOpenForm(true);
            setName('');
            setValue('');
            setPage(1);
            await getInvestments(1);
        } catch (error) {
            console.error('Erro ao salvar investimento:', error);
            alert('Erro ao salvar investimento. Verifique os campos.');
        }
    };

    const handleCancel = () => {
        setOpenForm(true);
        setName('');
        setValue('');
    };

    const handleOpenDelete = (investment: Investment) => {
        setInvestmentToDelete(investment);
    };

    const handleCancelDelete = () => {
        setInvestmentToDelete(null);
    };

    const handleConfirmDelete = async () => {
        if (!investmentToDelete) return;

        try {
            setIsPending(true);
            await API.delete(`/investimentos/${investmentToDelete.id}`);
            setInvestmentToDelete(null);
            await getInvestments(page);
        } finally {
            setIsPending(false);
        }
    };

    return (
        <>
            <div className="min-h-screen w-full bg-emerald-950 px-4 py-8">
                <div className="mx-auto min-h-screen w-full max-w-5xl">
                    <div className="mb-6 flex items-center justify-between">
                        <button
                            className="inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:border-emerald-600 hover:bg-emerald-900"
                            onClick={() => navigate('/home')}
                        >
                            <FaArrowLeft />
                        </button>
                        <div className="text-right">
                            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-200">Investimentos</p>
                            <h1 className="text-2xl font-bold text-white">Controle mensal</h1>
                        </div>
                    </div>

                    <div className="flex flex-col items-center">
                        <section className="grid w-full gap-4 sm:grid-cols-2">
                            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 shadow-sm">
                                <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Total na página</p>
                                <strong className="mt-3 block text-3xl font-bold text-emerald-950">
                                    {formatCurrency(totalInvestments)}
                                </strong>
                            </div>

                            <div className="rounded-2xl border border-emerald-800 bg-emerald-900 p-5 shadow-sm">
                                <p className="text-sm font-bold uppercase tracking-wide text-emerald-200">Registros</p>
                                <strong className="mt-3 block text-3xl font-bold text-emerald-50">
                                    {meta?.total ?? investmentStorage.length}
                                </strong>
                            </div>
                        </section>

                        {openForm ? (
                            <button
                                className="mt-5 flex min-h-24 w-full items-center justify-center rounded-2xl border border-emerald-300 bg-emerald-50 p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-100 hover:shadow-md active:scale-[0.99]"
                                onClick={handleAddInvestment}
                            >
                                <h2 className="text-center text-2xl font-bold text-emerald-700">
                                    + ADICIONAR INVESTIMENTO
                                </h2>
                            </button>
                        ) : (
                            <div className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border border-emerald-900 bg-emerald-50 p-6 shadow-sm animate-[formIn_180ms_ease-out]">
                                <div className="w-full space-y-4">
                                    <input
                                        type="text"
                                        placeholder="Nome do investimento"
                                        className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                                        onChange={(e) => setName(e.target.value)}
                                        value={name}
                                    />
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="Valor"
                                        className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                                        onChange={(e) => setValue(e.target.value)}
                                        value={value}
                                    />

                                    <button
                                        className="h-12 w-full rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
                                        onClick={handleSaveInvestment}
                                    >
                                        + ADICIONAR INVESTIMENTO
                                    </button>
                                    <button
                                        className="h-12 w-full rounded-xl border border-red-200 bg-red-50 px-5 text-base font-semibold text-red-700 transition hover:bg-red-100 active:scale-[0.99]"
                                        onClick={handleCancel}
                                    >
                                        CANCELAR
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="mt-8 flex w-full flex-col gap-4">
                            {investmentStorage.map((investment) => (
                                <div
                                    key={investment.id}
                                    className="relative w-full rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                                >
                                    <div
                                        className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-red-700 transition hover:bg-red-100"
                                        onClick={() => handleOpenDelete(investment)}
                                    >
                                        <span className="text-base font-bold"><FaTrash /></span>
                                    </div>
                                    <div className="flex min-h-24 flex-col gap-4 pr-12 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Investimento ativo</p>
                                            <h2 className="mt-1 text-2xl font-bold text-gray-950">{investment.name}</h2>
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
                                        onClick={() => setPage((p) => p - 1)}
                                        className="rounded-lg border border-emerald-700 bg-emerald-900 px-3 py-1.5 font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-40"
                                    >
                                        Anterior
                                    </button>
                                    <button
                                        type="button"
                                        disabled={page >= meta.totalPages}
                                        onClick={() => setPage((p) => p + 1)}
                                        className="rounded-lg border border-emerald-700 bg-emerald-900 px-3 py-1.5 font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-40"
                                    >
                                        Próxima
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(investmentToDelete)}
                title="Cancelar Investimento"
                message="Tem certeza que deseja cancelar este investimento?"
                onCancel={handleCancelDelete}
                onConfirm={handleConfirmDelete}
                confirmMessage="Excluir"
                confirmLoading={isPending}
            />
        </>
    );
}