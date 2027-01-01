import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signatureSchema, type SignatureFormData } from '../../schemas/signature.schema';
import { parseCurrencyInput } from '../../utils/currencyMask';
import API from '../../services/api';
import type { Account, AccountsResponse } from '../../types';

interface SignatureFormProps {
    onSave: (data: SignatureFormData) => Promise<void>;
    onCancel: () => void;
    isSaving: boolean;
}

export function SignatureForm({ onSave, onCancel, isSaving }: SignatureFormProps) {
    const [accounts, setAccounts] = useState<Account[]>([]);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<SignatureFormData>({
        resolver: zodResolver(signatureSchema),
        defaultValues: {
            name: '',
            value: 0,
            billing_day: undefined,
            account_id: null,
        },
    });

    useEffect(() => {
        API.get<AccountsResponse>('/contas')
            .then((res) => setAccounts(res.data.accounts ?? []))
            .catch(() => setAccounts([]));
    }, []);

    const onSubmit = async (data: SignatureFormData) => {
        await onSave(data);
        reset();
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border border-emerald-900 bg-emerald-50 p-6 shadow-sm animate-[formIn_180ms_ease-out]"
        >
            <div className="w-full space-y-4">
                <div>
                    <input
                        type="text"
                        placeholder="Nome da assinatura"
                        disabled={isSaving}
                        {...register('name')}
                        className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:opacity-60"
                    />
                    {errors.name && (
                        <p className="mt-1.5 text-xs font-medium text-red-600">
                            {errors.name.message}
                        </p>
                    )}
                </div>

                <div>
                    <Controller
                        name="value"
                        control={control}
                        render={({ field }) => (
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="R$ 0,00"
                                disabled={isSaving}
                                value={
                                    field.value
                                        ? field.value.toLocaleString('pt-BR', {
                                              style: 'currency',
                                              currency: 'BRL',
                                          })
                                        : ''
                                }
                                onChange={(e) => {
                                    const numeric = parseCurrencyInput(e.target.value);
                                    field.onChange(numeric);
                                }}
                                className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:opacity-60"
                            />
                        )}
                    />
                    {errors.value && (
                        <p className="mt-1.5 text-xs font-medium text-red-600">
                            {errors.value.message}
                        </p>
                    )}
                </div>

                <div>
                    <input
                        type="number"
                        min="1"
                        max="31"
                        placeholder="Dia de cobrança (1 a 31)"
                        disabled={isSaving}
                        {...register('billing_day')}
                        className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:opacity-60"
                    />
                    {errors.billing_day && (
                        <p className="mt-1.5 text-xs font-medium text-red-600">
                            {errors.billing_day.message}
                        </p>
                    )}
                </div>

                <div>
                    <select
                        disabled={isSaving}
                        {...register('account_id', {
                            setValueAs: (value) =>
                                value === '' || value == null ? null : Number(value),
                        })}
                        className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:opacity-60"
                    >
                        <option value="">Nenhuma conta (opcional)</option>
                        {accounts.map((account) => (
                            <option key={account.id} value={account.id}>
                                {account.name}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={isSaving}
                    className="h-12 w-full rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSaving ? 'SALVANDO...' : '+ ADICIONAR ASSINATURA'}
                </button>
                <button
                    type="button"
                    disabled={isSaving}
                    className="h-12 w-full rounded-xl border border-red-200 bg-red-50 px-5 text-base font-semibold text-red-700 transition hover:bg-red-100 active:scale-[0.99] disabled:opacity-60"
                    onClick={onCancel}
                >
                    CANCELAR
                </button>
            </div>
        </form>
    );
}