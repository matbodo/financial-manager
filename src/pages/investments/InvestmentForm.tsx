import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { investmentSchema, type InvestmentFormData } from '../../schemas/investment.schema';

interface InvestmentFormProps {
    onSave: (data: InvestmentFormData) => Promise<void>;
    onCancel: () => void;
    isSaving: boolean;
}

export function InvestmentForm({ onSave, onCancel, isSaving }: InvestmentFormProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<InvestmentFormData>({
        resolver: zodResolver(investmentSchema),
        defaultValues: {
            name: '',
            value: undefined,
        },
    });

    const onSubmit = async (data: InvestmentFormData) => {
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
                        placeholder="Nome do investimento"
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
                    <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        placeholder="Valor"
                        disabled={isSaving}
                        {...register('value')}
                        className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:opacity-60"
                    />
                    {errors.value && (
                        <p className="mt-1.5 text-xs font-medium text-red-600">
                            {errors.value.message}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={isSaving}
                    className="h-12 w-full rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSaving ? 'SALVANDO...' : '+ ADICIONAR INVESTIMENTO'}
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