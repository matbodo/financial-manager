import React, { useState } from 'react';
import API from '../services/api';
import { FaLock, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

export function ResetPasswordPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token') || '';

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage('');

        if (!token) {
            setErrorMessage('Token de recuperação ausente ou inválido.');
            return;
        }

        if (password.length < 6) {
            setErrorMessage('A nova senha deve ter pelo menos 6 caracteres.');
            return;
        }

        if (password !== confirmPassword) {
            setErrorMessage('As senhas não coincidem.');
            return;
        }

        try {
            setIsLoading(true);
            await API.post('/reset-password', { token, password });
            setSuccess(true);
            setTimeout(() => navigate('/login'), 2500);
        } catch (err) {
            const fallback = 'Link inválido ou expirado. Solicite uma nova recuperação de senha.';
            const message = axios.isAxiosError(err)
                ? err.response?.data?.message || fallback
                : fallback;

            setErrorMessage(message);
            toast.error(message); 
        } finally {
            setIsLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="flex min-h-screen w-full items-center justify-center bg-emerald-950 px-4 py-10">
                <div className="w-full max-w-md space-y-6 rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                    <FaExclamationTriangle className="mx-auto text-5xl text-amber-500" />
                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold text-gray-950">Link inválido</h1>
                        <p className="text-sm text-gray-600">
                            O token de recuperação não foi encontrado na URL. Solicite um novo link.
                        </p>
                    </div>
                    <Link
                        to="/forgot-password"
                        className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                        Solicitar novo link
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-emerald-950 px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
                {success ? (
                    <div className="space-y-6 text-center">
                        <FaCheckCircle className="mx-auto text-5xl text-emerald-600" />
                        <div className="space-y-2">
                            <h1 className="text-2xl font-bold text-gray-950">Senha redefinida!</h1>
                            <p className="text-sm text-gray-600">
                                Sua senha foi atualizada com sucesso. Redirecionando para o login...
                            </p>
                        </div>
                        <Link
                            to="/login"
                            className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                        >
                            Ir para o login
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2 text-center">
                            <h1 className="text-3xl font-bold tracking-tight text-gray-950">Nova senha</h1>
                            <p className="text-sm text-gray-600">
                                Digite e confirme sua nova senha de acesso.
                            </p>
                        </div>

                        {errorMessage && (
                            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {errorMessage}
                            </div>
                        )}

                        <div className="relative">
                            <input
                                type="password"
                                placeholder="Nova senha"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 pr-11 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                            />
                            <FaLock className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        </div>

                        <div className="relative">
                            <input
                                type="password"
                                placeholder="Confirmar nova senha"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 pr-11 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                            />
                            <FaLock className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="h-12 w-full rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
                        >
                            {isLoading ? 'Salvando...' : 'Redefinir senha'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}