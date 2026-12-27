import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaEnvelope, FaArrowLeft, FaCheckCircle } from 'react-icons/fa';
import API from '../services/api';

export function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage('');

        if (!email.trim()) {
            setErrorMessage('Informe seu e-mail.');
            return;
        }

        try {
            setIsLoading(true);
            await API.post('/forgot-password', { email: email.trim() });
            setSent(true);
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                setErrorMessage(
                error?.response?.data?.message ||
                    'Não foi possível enviar o e-mail de recuperação. Tente novamente.'
            );
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-emerald-950 px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
                {sent ? (
                    <div className="space-y-6 text-center">
                        <FaCheckCircle className="mx-auto text-5xl text-emerald-600" />
                        <div className="space-y-2">
                            <h1 className="text-2xl font-bold text-gray-950">Verifique seu e-mail</h1>
                            <p className="text-sm text-gray-600">
                                Se o endereço <strong>{email}</strong> estiver cadastrado, enviaremos um link para redefinir sua senha.
                            </p>
                        </div>
                        <Link
                            to="/login"
                            className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                        >
                            Voltar para o login
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2 text-center">
                            <h1 className="text-3xl font-bold tracking-tight text-gray-950">Recuperar senha</h1>
                            <p className="text-sm text-gray-600">
                                Informe o e-mail da sua conta para receber o link de redefinição.
                            </p>
                        </div>

                        {errorMessage && (
                            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {errorMessage}
                            </div>
                        )}

                        <div className="relative">
                            <input
                                type="email"
                                placeholder="E-mail"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 pr-11 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                            />
                            <FaEnvelope className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="h-12 w-full rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
                        >
                            {isLoading ? 'Enviando...' : 'Enviar link de recuperação'}
                        </button>

                        <div className="text-center text-sm text-gray-600">
                            <Link
                                to="/login"
                                className="inline-flex items-center gap-2 font-semibold text-emerald-700 transition hover:text-emerald-800"
                            >
                                <FaArrowLeft />
                                Voltar para o login
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}