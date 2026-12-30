import API from '../../services/api';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCheck, FaSignOutAlt } from 'react-icons/fa';
import { toast } from 'sonner';
import { notifyApiError } from '../../utils/toastError';
import { ConfirmDialog } from '../../molecules/confirmDialog';
import { formatCurrency } from '../../utils/formatCurrency';
import { Skeleton } from '../../components/Skeleton';
import {
    formatCurrencyInput,
    parseCurrencyInput,
    numberToCurrencyInput,
} from '../../utils/currencyMask';

export function HomePage() {
    const navigate = useNavigate();
    const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
    const [income, setIncome] = useState('');
    const [isLoadingSummary, setIsLoadingSummary] = useState(true);
    const [isSavingIncome, setIsSavingIncome] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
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

    return (
        <>
            <div className="flex min-h-screen w-full items-center justify-center bg-emerald-950 px-4 py-8">
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
                    <section className="mb-3 grid gap-4 rounded-2xl border bg-emerald-50 p-5 shadow-sm sm:grid-cols-3 sm:p-6">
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
                                        onChange={(e) => setIncome(formatCurrencyInput(e.target.value))}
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
                                        {formatCurrency(income ? parseCurrencyInput(income) - total.totalGeral : 0)}
                                    </span>
                                )}
                            </div>
                        </div>
                    </section>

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