import { toast } from "sonner";
import axios from "axios";

interface ApiErrorResponse {
  message?: string;
  errors?: Array<{ message?: string }> | Record<string, string[]>;
}

export function notifyApiError(
  error: unknown,
  fallback = "Ocorreu um erro inesperado.",
) {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const data = error.response?.data;

    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      toast.error(data.errors[0].message || data.message || fallback);
      return;
    }

    if (data?.message) {
      toast.error(data.message);
      return;
    }
  }

  toast.error(fallback);
}
