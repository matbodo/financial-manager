import type { Signature, PaginatedResponse, PaginationMeta } from '../../types';
import { useState, useEffect, useCallback } from 'react';
import API from '../../services/api';
import { ConfirmDialog } from '../../molecules/confirmDialog';
import { formatCurrency } from '../../utils/formatCurrency';
import { notifyApiError } from '../../utils/toastError';
import { Skeleton } from '../../components/Skeleton';
import { SignatureForm } from './SignatureForm';
import { SignatureList } from './SignatureList';
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export function AssinaturasPage() {
    const [signatures, setSignatures] = useState<Signature[]>([]);
    const [signatureToDelete, setSignatureToDelete] = useState<Signature | null>(null);
    const [meta, setMeta] = useState<PaginationMeta | null>(null);
    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);

    const limit = 10;
    const navigate = useNavigate();

    const totalSignatures = signatures.reduce(
        (total, signature) => total + Number(signature.value || 0),
        0
    );

    const getSignatures = useCallback(async (currentPage = page) => {
        setIsLoading(true);
        try {
            const response = await API.get<PaginatedResponse<Signature>>('/assinaturas', {
                params: { page: currentPage, limit },
            });

            const items = Array.isArray(response.data?.data) ? response.data.data : [];
            setSignatures(items);
            setMeta(response.data?.meta ?? null);
        } catch (error) {
            notifyApiError(error, 'Erro ao carregar assinaturas.');
            setSignatures([]);
            setMeta(null);
        } finally {
            setIsLoading(false);
        }
    }, [page]);

    useEffect(() => {
        getSignatures(page);
    }, [getSignatures, page]);

    const handleSaveSignature = async (data: {
        name: string;
        value: number;
        billing_day: number;
    }) => {
        setIsSaving(true);
        try {
            await API.post<Signature>('/assinaturas', {
                name: data.name,
                value: data.value,
                billing_day: data.billing_day,
            });

            toast.success('Assinatura adicionada com sucesso!');
            setIsFormOpen(false);
            setPage(1);
            await getSignatures(1);
        } catch (error) {
            notifyApiError(error, 'Erro ao salvar assinatura.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!signatureToDelete) return;

        setIsDeleting(true);
        try {
            await API.delete(`/assinaturas/${signatureToDelete.id}`);
            toast.success('Assinatura excluída com sucesso!');
            setSignatureToDelete(null);
            await getSignatures(page);
        } catch (error) {
            notifyApiError(error, 'Erro ao excluir assinatura.');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <>
            <div className="min-h-screen w-full bg-emerald-950 px-4 py-8">
                <div className="mx-auto min-h-screen w-full max-w-5xl">
                    <div className="mb-6 flex items-center justify-between">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:border-emerald-600 hover:bg-emerald-900"
                            onClick={() => navigate('/home')}
                        >
                            <FaArrowLeft />
                        </button>
                        <div className="text-right">
                            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-200">
                                Assinaturas
                            </p>
                            <h1 className="text-2xl font-bold text-white">Controle mensal</h1>
                        </div>
                    </div>

                    <div className="flex flex-col items-center">
                        <section className="grid w-full gap-4 sm:grid-cols-2">
                            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 shadow-sm">
                                <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
                                    Total na página
                                </p>
                                {isLoading ? (
                                    <Skeleton className="mt-3 h-9 w-36" />
                                ) : (
                                    <strong className="mt-3 block text-3xl font-bold text-emerald-950">
                                        {formatCurrency(totalSignatures)}
                                    </strong>
                                )}
                            </div>
                            <div className="rounded-2xl border border-emerald-800 bg-emerald-900 p-5 shadow-sm">
                                <p className="text-sm font-bold uppercase tracking-wide text-emerald-200">
                                    Registros
                                </p>
                                {isLoading ? (
                                    <Skeleton className="mt-3 h-9 w-16 bg-emerald-700/50" />
                                ) : (
                                    <strong className="mt-3 block text-3xl font-bold text-emerald-50">
                                        {meta?.total ?? signatures.length}
                                    </strong>
                                )}
                            </div>
                        </section>

                        {!isFormOpen ? (
                            <button
                                type="button"
                                className="mt-5 flex min-h-24 w-full items-center justify-center rounded-2xl border border-emerald-300 bg-emerald-50 p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-100 hover:shadow-md active:scale-[0.99]"
                                onClick={() => setIsFormOpen(true)}
                            >
                                <h2 className="text-center text-2xl font-bold text-emerald-700">
                                    + ADICIONAR ASSINATURA
                                </h2>
                            </button>
                        ) : (
                            <SignatureForm
                                onSave={handleSaveSignature}
                                onCancel={() => setIsFormOpen(false)}
                                isSaving={isSaving}
                            />
                        )}

                        <SignatureList
                            signatures={signatures}
                            meta={meta}
                            page={page}
                            isLoading={isLoading}
                            onPageChange={setPage}
                            onDelete={setSignatureToDelete}
                        />
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(signatureToDelete)}
                title="Cancelar Assinatura"
                message="Tem certeza que deseja cancelar esta assinatura?"
                onCancel={() => setSignatureToDelete(null)}
                onConfirm={handleConfirmDelete}
                confirmMessage="Excluir"
                confirmLoading={isDeleting}
            />
        </>
    );
}