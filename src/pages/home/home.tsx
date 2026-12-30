import API from '../../services/api';
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCheck, FaSignOutAlt, FaArrowUp, FaArrowDown } from 'react-icons/fa';
import { toast } from 'sonner';
import { notifyApiError } from '../../utils/toastError';
import { ConfirmDialog } from '../../molecules/confirmDialog';
import { formatCurrency } from '../../utils/formatCurrency';
import { Skeleton } from '../../components/Skeleton';
import { CategoriesChart } from './CategoriesChart';
import { EvolutionChart } from './EvolutionChart';
import {
    formatCurrencyInput,
    parseCurrencyInput,
    numberToCurrencyInput,
} from '../../utils/currencyMask';
import type {
    AnalyticalSummary,
    CategoriesSummaryResponse,
    EvolutionSummaryResponse,
} from '../../types';

const MONTHS = [
    { value: 1, label: 'Janeiro' },
    { value: 2, label: 'Fevereiro' },
    { value: 3, label: 'Março' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Maio' },
    { value: 6, label: 'Junho' },
    { value: 7, label: 'Julho' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Setembro' },
    { value: 10, label: 'Outubro' },
    { value: 11, label: 'Novembro' },
    { value: 12, label: 'Dezembro' },
];

const currentDate = new Date();
const YEARS = Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() - 2 + i);

export function HomePage() {
    const navigate = useNavigate();
    const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
    const [income, setIncome] = useState('');
    const [month, setMonth] = useState(currentDate.getMonth() + 1);
    const [year, setYear] = useState(currentDate.getFullYear());
    const [isLoadingSummary, setIsLoadingSummary] = useState(true);
    const [isLoadingAnalytical, setIsLoadingAnalytical] = useState(true);
    const [isSavingIncome, setIsSavingIncome] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [analytical, setAnalytical] = useState<AnalyticalSummary | null>(null);
    const [categories, setCategories] = useState<CategoriesSummaryResponse | null>(null);
    const [evolution, setEvolution] = useState<EvolutionSummaryResponse | null>(null);
    const [isLoadingCharts, setIsLoadingCharts] = useState(true);
    const [total, setTotal] = useState({
        assinaturas: 0,
        gastos: 0,
        investimentos: 0,
        totalGeral: 0,
    });

    const userStorage =
        localStorage.getItem('user') || sessionStorage.getItem('user');
    const hasUser = Boolean(userStorage);

    const handleIncomeChange = async () => {
        setIsSavingIncome(true);
        try {
            const response = await API.patch(`/usuarios/renda`, {
                income: parseCurrencyInput(income),
            });

            setIncome(numberToCurrencyInput(response.data.income));
            toast.success('Renda atualizada com sucesso!');
        } catch (error) {
            notifyApiError(error, 'Erro ao atualizar a renda.');
        } finally {
            setIsSavingIncome(false);
        }
    };

    const handleLogout = async () => {
        const refreshToken =
            localStorage.getItem('refreshToken') ||
            sessionStorage.getItem('refreshToken');

        setIsLoggingOut(true);
        try {
            if (refreshToken) {
                await API.post('/logout', { refreshToken });
            }
        } catch (error) {
            console.error('Erro ao revogar sessão no servidor:', error);
        } finally {
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            sessionStorage.removeItem('user');
            sessionStorage.removeItem('token');
            sessionStorage.removeItem('refreshToken');

            setIsLoggingOut(false);
            setLogoutDialogOpen(false);
            navigate('/login');
        }
    };

    useEffect(() => {
        async function totalResponse() {
            if (!hasUser) {
                setIsLoadingSummary(false);
                return;
            }

            setIsLoadingSummary(true);
            try {
                const response = await API.get(`/resumo`);
                setTotal(response.data);
                setIncome(numberToCurrencyInput(response.data.income));
            } catch (error) {
                notifyApiError(error, 'Erro ao carregar o resumo.');
            } finally {
                setIsLoadingSummary(false);
            }
        }

        totalResponse();
    }, [hasUser]);

    const fetchAnalytical = useCallback(async () => {
        if (!hasUser) {
            setIsLoadingAnalytical(false);
            return;
        }

        setIsLoadingAnalytical(true);
        try {
            const response = await API.get<AnalyticalSummary>('/resumo/analitico', {
                params: { month, year },
            });
            setAnalytical(response.data);
        } catch (error) {
            notifyApiError(error, 'Erro ao carregar o resumo analítico.');
            setAnalytical(null);
        } finally {
            setIsLoadingAnalytical(false);
        }
    }, [hasUser, month, year]);

    useEffect(() => {
        fetchAnalytical();
    }, [fetchAnalytical]);

    const fetchCharts = useCallback(async () => {
        if (!hasUser) {
            setIsLoadingCharts(false);
            return;
        }

        setIsLoadingCharts(true);
        try {
            const [categoriesRes, evolutionRes] = await Promise.all([
                API.get<CategoriesSummaryResponse>('/resumo/categorias', {
                    params: { month, year },
                }),
                API.get<EvolutionSummaryResponse>('/resumo/evolucao', {
                    params: { month, year },
                }),
            ]);

            setCategories(categoriesRes.data);
            setEvolution(evolutionRes.data);
        } catch (error) {
            notifyApiError(error, 'Erro ao carregar os gráficos.');
            setCategories(null);
            setEvolution(null);
        } finally {
            setIsLoadingCharts(false);
        }
    }, [hasUser, month, year]);

    useEffect(() => {
        fetchCharts();
    }, [fetchCharts]);

    const variation = analytical?.comparison.expenseVariationPercentage ?? 0;
    const isVariationIncrease = variation > 0;
    const isVariationDecrease = variation < 0;

    const planned = analytical?.budgetsOverview.totalPlanned ?? 0;
    const remaining = analytical?.budgetsOverview.remainingOverall ?? 0;
    const spentInPeriod = analytical?.totals.expenses ?? 0;
    const budgetProgress =
        planned > 0 ? Math.min(Math.round((spentInPeriod / planned) * 100), 100) : 0;

    return (
        <>
            <div className="flex min-h-screen w-full items-center justify-center bg-emerald-950 px-4 py-8">
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
                    {/* Filtro global de período */}
                    <div className="flex flex-col gap-3 rounded-2xl border border-emerald-800 bg-emerald-900/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">
                                Período analítico
                            </p>
                            <h2 className="text-lg font-bold text-white">
                                Visão geral financeira
                            </h2>
                        </div>
                        <div className="flex gap-2">
                            <select
                                aria-label="Selecionar mês"
                                value={month}
                                onChange={(e) => setMonth(Number(e.target.value))}
                                className="h-10 rounded-xl border border-emerald-700 bg-emerald-950 px-3 text-sm font-semibold text-emerald-50 transition focus:border-emerald-400 focus:outline-none"
                            >
                                {MONTHS.map((m) => (
                                    <option key={m.value} value={m.value}>
                                        {m.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                aria-label="Selecionar ano"
                                value={year}
                                onChange={(e) => setYear(Number(e.target.value))}
                                className="h-10 rounded-xl border border-emerald-700 bg-emerald-950 px-3 text-sm font-semibold text-emerald-50 transition focus:border-emerald-400 focus:outline-none"
                            >
                                {YEARS.map((y) => (
                                    <option key={y} value={y}>
                                        {y}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Renda, Gasto Total e Saldo */}
                    <section className="grid gap-4 rounded-2xl border bg-emerald-50 p-5 shadow-sm sm:grid-cols-3 sm:p-6">
                        <div className="rounded-xl border border-emerald-700 bg-white p-5 shadow-sm">
                            <h1 className="text-sm font-bold uppercase tracking-wide text-emerald-700">
                                RENDA ATUAL
                            </h1>
                            {isLoadingSummary ? (
                                <Skeleton className="mt-4 h-14 w-full rounded-xl" />
                            ) : (
                                <div className="relative mt-4">
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="R$ 0,00"
                                        value={income}
                                        disabled={isSavingIncome}
                                        onChange={(e) =>
                                            setIncome(formatCurrencyInput(e.target.value))
                                        }
                                        className="h-14 w-full rounded-xl border border-emerald-700 bg-emerald-50 px-4 pr-14 text-2xl font-bold text-emerald-700 transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:opacity-60"
                                    />

                                    <button
                                        type="button"
                                        aria-label="Salvar renda"
                                        disabled={isSavingIncome}
                                        onClick={handleIncomeChange}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-emerald-600 px-3 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <FaCheck />
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="rounded-xl border border-emerald-200 bg-emerald-600 p-5 shadow-sm">
                            <h1 className="text-sm font-bold uppercase tracking-wide text-emerald-200">
                                GASTO TOTAL
                            </h1>
                            <div className="mt-4 flex h-14 items-center rounded-xl border border-emerald-200 bg-emerald-700 px-4">
                                {isLoadingSummary ? (
                                    <Skeleton className="h-7 w-32 bg-emerald-200/30" />
                                ) : (
                                    <span className="text-2xl font-bold text-emerald-200">
                                        {formatCurrency(total.totalGeral)}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="rounded-xl border border-emerald-300 bg-emerald-900 p-5 shadow-sm">
                            <h1 className="text-sm font-bold uppercase tracking-wide text-emerald-500">
                                SALDO DISPONÍVEL
                            </h1>
                            <div className="mt-4 flex h-14 items-center rounded-xl border border-emerald-500 bg-emerald-950 px-4">
                                {isLoadingSummary ? (
                                    <Skeleton className="h-7 w-32 bg-emerald-500/30" />
                                ) : (
                                    <span className="text-2xl font-bold text-emerald-500">
                                        {formatCurrency(
                                            income
                                                ? parseCurrencyInput(income) - total.totalGeral
                                                : 0
                                        )}
                                    </span>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Cards analíticos */}
                    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-2xl border border-emerald-800 bg-emerald-900 p-5 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">
                                Taxa de investimento
                            </p>
                            {isLoadingAnalytical ? (
                                <Skeleton className="mt-3 h-8 w-24 bg-emerald-700/50" />
                            ) : (
                                <>
                                    <strong className="mt-2 block text-2xl font-bold text-white">
                                        {(analytical?.totals.investmentRate ?? 0).toFixed(2)}%
                                    </strong>
                                    <p className="mt-1 text-xs text-emerald-200/80">
                                        {formatCurrency(analytical?.totals.investments ?? 0)} investidos
                                    </p>
                                </>
                            )}
                        </div>

                        <div className="rounded-2xl border border-emerald-800 bg-emerald-900 p-5 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">
                                Gastos vs. mês anterior
                            </p>
                            {isLoadingAnalytical ? (
                                <Skeleton className="mt-3 h-8 w-24 bg-emerald-700/50" />
                            ) : (
                                <>
                                    <strong
                                        className={`mt-2 flex items-center gap-1.5 text-2xl font-bold ${
                                            isVariationIncrease
                                                ? 'text-red-400'
                                                : isVariationDecrease
                                                  ? 'text-emerald-400'
                                                  : 'text-white'
                                        }`}
                                    >
                                        {isVariationIncrease && <FaArrowUp className="text-base" />}
                                        {isVariationDecrease && <FaArrowDown className="text-base" />}
                                        {variation > 0 ? `+${variation.toFixed(1)}%` : `${variation.toFixed(1)}%`}
                                    </strong>
                                    <p className="mt-1 text-xs text-emerald-200/80">
                                        Anterior: {formatCurrency(analytical?.comparison.previousMonthExpenses ?? 0)}
                                    </p>
                                </>
                            )}
                        </div>

                        <div className="rounded-2xl border border-emerald-800 bg-emerald-900 p-5 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">
                                Assinaturas ativas
                            </p>
                            {isLoadingAnalytical ? (
                                <Skeleton className="mt-3 h-8 w-28 bg-emerald-700/50" />
                            ) : (
                                <>
                                    <strong className="mt-2 block text-2xl font-bold text-white">
                                        {formatCurrency(analytical?.totals.activeSubscriptions ?? 0)}
                                    </strong>
                                    <p className="mt-1 text-xs text-emerald-200/80">
                                        {analytical?.totals.activeSubscriptionsCount ?? 0} ativa(s)
                                    </p>
                                </>
                            )}
                        </div>

                        <div className="rounded-2xl border border-emerald-800 bg-emerald-900 p-5 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">
                                Orçamento planejado
                            </p>
                            {isLoadingAnalytical ? (
                                <Skeleton className="mt-3 h-8 w-28 bg-emerald-700/50" />
                            ) : (
                                <>
                                    <strong className="mt-2 block text-2xl font-bold text-white">
                                        {formatCurrency(planned)}
                                    </strong>
                                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-emerald-950">
                                        <div
                                            className={`h-full rounded-full transition-all ${
                                                remaining < 0 ? 'bg-red-400' : 'bg-emerald-400'
                                            }`}
                                            style={{ width: `${budgetProgress}%` }}
                                        />
                                    </div>
                                    <p
                                        className={`mt-1.5 text-xs font-medium ${
                                            remaining < 0 ? 'text-red-300' : 'text-emerald-200/80'
                                        }`}
                                    >
                                        {planned > 0
                                            ? `Restante: ${formatCurrency(remaining)}`
                                            : 'Sem orçamento definido'}
                                    </p>
                                </>
                            )}
                        </div>
                    </section>

                    <section className="grid gap-4 lg:grid-cols-2">
                        <CategoriesChart data={categories} isLoading={isLoadingCharts} />
                        <EvolutionChart data={evolution} isLoading={isLoadingCharts} />
                    </section>

                    {/* Navegação */}
                    <button
                        type="button"
                        className="flex min-h-28 w-full items-center justify-between gap-4 rounded-2xl border border-emerald-700 bg-emerald-50 p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
                        onClick={() => navigate('/assinaturas')}
                    >
                        <h2 className="text-2xl font-bold text-emerald-700">ASSINATURAS</h2>
                        {isLoadingSummary ? (
                            <Skeleton className="h-12 w-40 rounded-xl" />
                        ) : (
                            <span className="shrink-0 rounded-xl bg-emerald-900 px-4 py-3 text-lg font-bold text-emerald-100">
                                TOTAL: {formatCurrency(total.assinaturas)}
                            </span>
                        )}
                    </button>

                    <button
                        type="button"
                        className="flex min-h-28 w-full items-center justify-between gap-4 rounded-2xl border border-emerald-700 bg-emerald-50 p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
                        onClick={() => navigate('/gastos')}
                    >
                        <h2 className="text-2xl font-bold text-emerald-700">GASTOS</h2>
                        {isLoadingSummary ? (
                            <Skeleton className="h-12 w-40 rounded-xl" />
                        ) : (
                            <span className="shrink-0 rounded-xl bg-emerald-900 px-4 py-3 text-lg font-bold text-emerald-100">
                                TOTAL: {formatCurrency(total.gastos)}
                            </span>
                        )}
                    </button>

                    <button
                        type="button"
                        className="flex min-h-28 w-full items-center justify-between gap-4 rounded-2xl border border-emerald-700 bg-emerald-50 p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md"
                        onClick={() => navigate('/investimentos')}
                    >
                        <h2 className="text-2xl font-bold text-emerald-700">INVESTIMENTOS</h2>
                        {isLoadingSummary ? (
                            <Skeleton className="h-12 w-40 rounded-xl" />
                        ) : (
                            <span className="shrink-0 rounded-xl bg-emerald-900 px-4 py-3 text-lg font-bold text-emerald-100">
                                TOTAL: {formatCurrency(total.investimentos)}
                            </span>
                        )}
                    </button>
                </div>
                <button
                    type="button"
                    aria-label="Sair do sistema"
                    className="fixed bottom-4 right-4 px-4 py-2 text-base font-bold text-red-600 transition hover:-translate-y-0.5"
                    onClick={() => setLogoutDialogOpen(true)}
                >
                    <FaSignOutAlt />
                </button>
            </div>
            <ConfirmDialog
                open={logoutDialogOpen}
                title="Sair do sistema"
                message="Tem certeza que deseja sair do sistema?"
                confirmMessage="Sair"
                confirmLoading={isLoggingOut}
                onCancel={() => setLogoutDialogOpen(false)}
                onConfirm={handleLogout}
            />
        </>
    );
}