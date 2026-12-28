import React, { useState } from 'react';

interface InvestmentFormProps {
    onSave: (data: { name: string; value: number }) => Promise<void>;
    onCancel: () => void;
    isSaving: boolean;
}

export function InvestmentForm({ onSave, onCancel, isSaving }: InvestmentFormProps) {
    const [name, setName] = useState('');
    const [value, setValue] = useState('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!name.trim() || !value || Number(value) <= 0) return;

        await onSave({ name: name.trim(), value: Number(value) });
        setName('');
        setValue('');
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border border-emerald-900 bg-emerald-50 p-6 shadow-sm animate-[formIn_180ms_ease-out]"
        >
            <div className="w-full space-y-4">
                <input
                    type="text"
                    placeholder="Nome do investimento"
                    className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                    onChange={(e) => setName(e.target.value)}
                    value={name}
                    disabled={isSaving}
                />
                <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="Valor"
                    className="h-12 w-full rounded-xl border border-emerald-700 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                    onChange={(e) => setValue(e.target.value)}
                    value={value}
                    disabled={isSaving}
                />

                <button
                    type="submit"
                    disabled={isSaving || !name.trim() || !value}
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