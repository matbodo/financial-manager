export function formatCurrencyInput(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";

  const numericValue = Number(digits) / 100;

  return numericValue.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function parseCurrencyInput(value: string): number {
  const digits = value.replace(/\D/g, "");
  if (!digits) return 0;

  return Number(digits) / 100;
}

export function numberToCurrencyInput(
  value: number | string | null | undefined,
): string {
  const numericValue = Number(value);
  if (!numericValue || Number.isNaN(numericValue)) return "";

  return numericValue.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
