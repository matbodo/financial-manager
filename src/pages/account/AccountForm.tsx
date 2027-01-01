import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { accountSchema, type AccountFormData } from '../../schemas/account.schema';
import { parseCurrencyInput } from '../../utils/currencyMask';
import type { Account } from '../../types';

interface AccountFormProps {
    initialData?: Account | null;
    onSave: (data: AccountFormData) => Promise<void>;
    onCancel: () => void;
    isSaving: boolean;
}

const ACCOUNT_TYPES = [
    { value: 'CHECKING', label: 'Conta Corrente' },
    { value: 'SAVINGS', label: 'Poupança' },
    { value: 'WALLET', label: 'Carteira' },
    { value: 'INVESTMENT', label: 'Investimentos' },
] as const;

export function AccountForm({
    initialData,
    onSave,
    onCancel,
    isSaving,
}: AccountFormProps) {
    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<AccountFormData>({
        resolver: zodResolver(accountSchema),
        defaultValues: {
            name: '',
            type: 'CHECKING',
            balance: 0,
            color: '#10b981',
        },
    });

    useEffect(() => {
        if (initialData) {
            reset({
                name: initialData.name,
                type: initialData.type,
                balance: Number(initialData.balance),
                color: initialData.color || '#10b981',
            });
        } else {
            reset({
                name: '',
                type: 'CHECKING',
                balance: 0,
                color: '#10b981',
            });
        }
    }, [initialData, reset]);

    const onSubmit = async (data: AccountFormData) => {
        await onSave(data);
        if (!initialData) reset();
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-4 flex w-full flex-col rounded-2xl border border-emerald-900 bg-emerald-50 p-6 shadow-sm"
        >
            <div className="w-full space-y-4">
                <div>
                    <input
                        type="text"
                        placeholder="Nome da conta (ex: Nubank, Carteira)"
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

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <select
                            disabled={isSaving}
                            {...register('type')}
                            className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:opacity-60"
                        >
                            {ACCOUNT_TYPES.map((item) => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>
                        {errors.type && (
                            <p className="mt-1.5 text-xs font-medium text-red-600">
                                {errors.type.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <Controller
                            name="balance"
                            control={control}
                            render={({ field }) => (
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="Saldo inicial (R$ 0,00)"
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
                                        field.onChange(parseCurrencyInput(e.target.value));
                                    }}
                                    className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:opacity-60"
                                />
                            )}
                        />
                        {errors.balance && (
                            <p className="mt-1.5 text-xs font-medium text-red-600">
                                {errors.balance.message}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <label className="text-sm font-semibold text-emerald-900">
                        Cor da conta:
                    </label>
                    <input
                        type="color"
                        disabled={isSaving}
                        {...register('color')}
                        className="h-10 w-16 cursor-pointer rounded-lg border border-emerald-700 bg-white p-1 disabled:opacity-60"
                    />
                    {errors.color && (
                        <p className="text-xs font-medium text-red-600">
                            {errors.color.message}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="h-12 flex-1 rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSaving
                            ? 'SALVANDO...'
                            : initialData
                              ? 'SALVAR ALTERAÇÕES'
                              : '+ ADICIONAR CONTA'}
                    </button>
                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onCancel}
                        className="h-12 flex-1 rounded-xl border border-red-600 bg-white px-5 text-base font-semibold text-red-600 transition hover:bg-red-50 active:scale-[0.99] disabled:opacity-60"
                    >
                        CANCELAR
                    </button>
                </div>
            </div>
        </form>
    );
}