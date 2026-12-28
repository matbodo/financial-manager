import React, { useState } from 'react';

interface SignatureFormProps {
    onSave: (data: { name: string; value: number; billing_day: number }) => Promise<void>;
    onCancel: () => void;
    isSaving: boolean;
}

export function SignatureForm({ onSave, onCancel, isSaving }: SignatureFormProps) {
    const [name, setName] = useState('');
    const [value, setValue] = useState('');
    const [billingDay, setBillingDay] = useState('');

    const dayNumber = Number(billingDay);
    const isValid =
        name.trim().length > 0 &&
        Number(value) > 0 &&
        Number.isInteger(dayNumber) &&
        dayNumber >= 1 &&
        dayNumber <= 31;

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!isValid) return;

        await onSave({
            name: name.trim(),
            value: Number(value),
            billing_day: dayNumber,
        });
        setName('');
        setValue('');
        setBillingDay('');
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border border-emerald-900 bg-emerald-50 p-6 shadow-sm animate-[formIn_180ms_ease-out]"
        >
            <div className="w-full space-y-4">
                <input
                    type="text"
                    placeholder="Nome da assinatura"
                    className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                    onChange={(e) => setName(e.target.value)}
                    value={name}
                    disabled={isSaving}
                />
                <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="Valor mensal"
                    className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                    onChange={(e) => setValue(e.target.value)}
                    value={value}
                    disabled={isSaving}
                />
                <input
                    type="number"
                    min="1"
                    max="31"
                    placeholder="Dia de cobrança (1 a 31)"
                    className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                    onChange={(e) => setBillingDay(e.target.value)}
                    value={billingDay}
                    disabled={isSaving}
                />

                <button
                    type="submit"
                    disabled={isSaving || !isValid}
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