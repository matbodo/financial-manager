import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FaUser, FaLock, FaExclamationTriangle } from 'react-icons/fa';
import API from '../services/api';
import { notifyApiError } from '../utils/toastError';
import { loginSchema, type LoginFormData } from '../schemas/auth.schema';
import type { User } from '../types';

interface AuthResponse {
    token: string;
    refreshToken?: string;
    user: User;
}

export function LoginPage() {
    const [rememberMe, setRememberMe] = useState(false);
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data: LoginFormData) => {
        try {
            const response = await API.post<AuthResponse>('/login', data);

            const { token, refreshToken, user } = response.data;
            const storage = rememberMe ? localStorage : sessionStorage;
            const otherStorage = rememberMe ? sessionStorage : localStorage;

            otherStorage.removeItem('token');
            otherStorage.removeItem('refreshToken');
            otherStorage.removeItem('user');

            storage.setItem('token', token);
            storage.setItem('user', JSON.stringify(user));

            if (refreshToken) {
                storage.setItem('refreshToken', refreshToken);
            }

            navigate('/home');
        } catch (error) {
            notifyApiError(error, 'Email ou senha incorretos.');
        }
    };

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-emerald-950 px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
                    <div className="space-y-2 text-center">
                        <h1 className="text-3xl font-bold tracking-tight text-gray-950">
                            Acesse o sistema
                        </h1>
                    </div>

                    <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900">
                        <FaExclamationTriangle className="mt-0.5 shrink-0 text-amber-600" />
                        <p>
                            Este projeto está em desenvolvimento para fins de portfólio.
                            Não utilize dados reais ou informações sensíveis.
                        </p>
                    </div>

                    <div>
                        <div className="relative">
                            <input
                                type="email"
                                placeholder="E-mail"
                                disabled={isSubmitting}
                                {...register('email')}
                                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 pr-11 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:opacity-60"
                            />
                            <FaUser className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        </div>
                        {errors.email && (
                            <p className="mt-1.5 text-xs font-medium text-red-600">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <div className="relative">
                            <input
                                type="password"
                                placeholder="Senha"
                                disabled={isSubmitting}
                                {...register('password')}
                                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 pr-11 text-gray-900 placeholder:text-gray-400 transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 disabled:opacity-60"
                            />
                            <FaLock className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        </div>
                        {errors.password && (
                            <p className="mt-1.5 text-xs font-medium text-red-600">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-3 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="h-4 w-4 rounded border-gray-300 text-emerald-600 accent-emerald-600"
                            />
                            Lembre de mim
                        </label>
                        <Link
                            to="/forgot-password"
                            className="font-medium text-emerald-700 transition hover:text-emerald-800"
                        >
                            Esqueci minha senha
                        </Link>
                    </div>

                    <button
                        className="h-12 w-full rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                        type="submit"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Entrando...' : 'Entrar'}
                    </button>

                    <div className="text-center text-sm text-gray-600">
                        Não tem uma conta?{' '}
                        <Link
                            to="/register"
                            className="font-semibold text-emerald-700 transition hover:text-emerald-800"
                        >
                            Registre-se
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}