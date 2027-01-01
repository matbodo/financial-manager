import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { toast } from 'sonner';
import API from '../../services/api';
import { notifyApiError } from '../../utils/toastError';
import { formatCurrency } from '../../utils/formatCurrency';
import { Skeleton } from '../../components/Skeleton';
import { ConfirmDialog } from '../../molecules/confirmDialog';
import { AccountForm } from './AccountForm';
import type { Account, AccountsResponse, AccountType } from '../../types';
import type { AccountFormData } from '../../schemas/account.schema';

const TYPE_LABELS: Record<AccountType, string> = {
    CHECKING: 'Conta Corrente',
    SAVINGS: 'Poupança',
    WALLET: 'Carteira',
    INVESTMENT: 'Investimentos',
};

export function AccountsPage() {
    const navigate = useNavigate();
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [totalBalance, setTotalBalance] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingAccount, setEditingAccount] = useState<Account | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Account | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchAccounts = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await API.get<AccountsResponse>('/contas');
            setAccounts(response.data.accounts ?? []);
            setTotalBalance(response.data.totalBalance ?? 0);
        } catch (error) {
            notifyApiError(error, 'Erro ao carregar contas.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAccounts();
    }, [fetchAccounts]);

    const handleSave = async (data: AccountFormData) => {
        setIsSaving(true);
        try {
            if (editingAccount) {
                await API.put(`/contas/${editingAccount.id}`, data);
                toast.success('Conta atualizada com sucesso!');
            } else {
                await API.post('/contas', data);
                toast.success('Conta criada com sucesso!');
            }
            setShowForm(false);
            setEditingAccount(null);
            await fetchAccounts();
        } catch (error) {
            notifyApiError(error, 'Erro ao salvar conta.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        try {
            await API.delete(`/contas/${deleteTarget.id}`);
            toast.success('Conta removida com sucesso!');
            setDeleteTarget(null);
            await fetchAccounts();
        } catch (error) {
            notifyApiError(error, 'Erro ao excluir conta.');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-emerald-950 px-4 py-8">
            <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
                <div className="flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => navigate('/home')}
                        className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 bg-emerald-900 px-4 py-2 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-800"
                    >
                        <FaArrowLeft /> Voltar
                    </button>
                    <h1 className="text-2xl font-bold text-white">Minhas Contas</h1>
                </div>

                <div className="rounded-2xl border border-emerald-700 bg-emerald-900 p-6 shadow-sm">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">
                        Saldo consolidado
                    </p>
                    {isLoading ? (
                        <Skeleton className="mt-2 h-10 w-44 bg-emerald-700/50" />
                    ) : (
                        <strong className="mt-1 block text-3xl font-bold text-white">
                            {formatCurrency(totalBalance)}
                        </strong>
                    )}
                </div>

                {!showForm ? (
                    <button
                        type="button"
                        onClick={() => {
                            setEditingAccount(null);
                            setShowForm(true);
                        }}
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                        <FaPlus /> NOVA CONTA
                    </button>
                ) : (
                    <AccountForm
                        initialData={editingAccount}
                        isSaving={isSaving}
                        onSave={handleSave}
                        onCancel={() => {
                            setShowForm(false);
                            setEditingAccount(null);
                        }}
                    />
                )}

                {/* Lista de contas */}
                {isLoading ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Skeleton className="h-28 w-full rounded-2xl bg-emerald-800/60" />
                        <Skeleton className="h-28 w-full rounded-2xl bg-emerald-800/60" />
                    </div>
                ) : accounts.length === 0 ? (
                    <div className="rounded-2xl border border-emerald-800 bg-emerald-900/50 p-8 text-center text-sm text-emerald-200">
                        Nenhuma conta cadastrada ainda. Clique em <strong>Nova Conta</strong> para começar.
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {accounts.map((account) => (
                            <div
                                key={account.id}
                                className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-800 bg-emerald-50 p-5 shadow-sm"
                                style={{ borderLeftWidth: '6px', borderLeftColor: account.color }}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                                            {TYPE_LABELS[account.type]}
                                        </span>
                                        <h2 className="text-lg font-bold text-gray-900">
                                            {account.name}
                                        </h2>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            aria-label={`Editar ${account.name}`}
                                            onClick={() => {
                                                setEditingAccount(account);
                                                setShowForm(true);
                                            }}
                                            className="rounded-lg bg-emerald-100 p-2 text-emerald-700 transition hover:bg-emerald-200"
                                        >
                                            <FaEdit />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label={`Excluir ${account.name}`}
                                            onClick={() => setDeleteTarget(account)}
                                            className="rounded-lg bg-red-100 p-2 text-red-600 transition hover:bg-red-200"
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                                <strong className="text-2xl font-bold text-emerald-900">
                                    {formatCurrency(account.balance)}
                                </strong>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Excluir conta"
                message={`Tem certeza que deseja excluir a conta "${deleteTarget?.name}"?`}
                confirmMessage="Excluir"
                confirmLoading={isDeleting}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
            />
        </div>
    );
}