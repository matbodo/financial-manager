export type AccountType = "CHECKING" | "SAVINGS" | "WALLET" | "INVESTMENT";

export type InvoiceStatus = "OPEN" | "CLOSED" | "PAID";

export type CaptureMethod =
  | "MANUAL"
  | "STATEMENT_IMPORT"
  | "NOTIFICATION_WEBHOOK"
  | "EMAIL_FORWARD";

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface User {
  id: number;
  name: string | null;
  email: string | null;
  income?: number | null;
  capture_method: CaptureMethod;
  api_key_prefix?: string | null;
  api_key_created_at?: string | null;
  createdAt?: string | null;
}

export interface Category {
  id: number;
  name: string;
  color: string | null;
  icon?: string | null;
  user_id: number;
  created_at: string;
}

export interface Account {
  id: number;
  name: string;
  type: AccountType;
  balance: number;
  color?: string | null;
  user_id: number;
  created_at: string;
}

export interface CreditCard {
  id: number;
  name: string;
  limit: number;
  closing_day: number;
  due_day: number;
  color?: string | null;
  user_id: number;
  account_id?: number | null;
  account?: Account | null;
  currentInvoiceTotal?: number; // campo calculado pela API (não existe na tabela)
  created_at: string;
}

export interface Invoice {
  id: number;
  month: number;
  year: number;
  closing_date: string;
  due_date: string;
  total_amount: number;
  status: InvoiceStatus;
  paid_at?: string | null;
  credit_card_id: number;
  credit_card?: CreditCard;
  expenses?: Expense[];
  created_at: string;
}

export interface Expense {
  id: number;
  name: string;
  value: number;
  date?: string | null;
  user_id: number;
  category_id?: number | null;
  account_id?: number | null;
  invoice_id?: number | null;
  installment_group_id?: string | null;
  installment_number?: number | null;
  total_installments?: number | null;
  external_id?: string | null;
  category?: Category | null;
  account?: Account | null;
  invoice?: Invoice | null;
  created_at?: string | null;
}

export interface Investment {
  id: number;
  name: string;
  value: number;
  date?: string | null;
  user_id: number;
  category_id?: number | null;
  account_id?: number | null;
  category?: Category | null;
  account?: Account | null;
  created_at?: string | null;
}

export interface Signature {
  id: number;
  name: string;
  value: number;
  date?: string | null;
  billing_day?: number | null;
  active: boolean;
  user_id: number;
  category_id?: number | null;
  account_id?: number | null;
  category?: Category | null;
  account?: Account | null;
  created_at?: string | null;
}

export interface Budget {
  id: number;
  amount: number;
  month: number;
  year: number;
  user_id: number;
  category_id: number;
  category?: Category;
  created_at?: string | null;
}

export interface CategoryExpenseSummary {
  categoryId: number | null;
  categoryName: string;
  color: string;
  total: number;
  count: number;
  percentageOfTotal: number;
}

export interface AnalyticalSummary {
  period: {
    month: number;
    year: number;
  };
  totals: {
    expenses: number;
    investments: number;
    activeSubscriptions: number;
    activeSubscriptionsCount: number;
    investmentRate: number;
  };
  comparison: {
    previousMonth: {
      month: number;
      year: number;
    };
    previousMonthExpenses: number;
    expenseVariationPercentage: number;
  };
  budgetsOverview: {
    totalPlanned: number;
    remainingOverall: number;
  };
  expensesByCategory: CategoryExpenseSummary[];
}

export interface CategoryChartSlice {
  categoryId: number | null;
  name: string;
  value: number;
  color: string;
  percentage: number;
  count: number;
}

export interface CategoriesSummaryResponse {
  total: number;
  slicesCount: number;
  data: CategoryChartSlice[];
}

export interface EvolutionPoint {
  month: number;
  year: number;
  label: string;
  invested: number;
  expenses: number;
  accumulatedPatrimony: number;
}

export interface EvolutionSummaryResponse {
  initialPatrimony: number;
  currentPatrimony: number;
  periodGrowth: number;
  data: EvolutionPoint[];
}

export type AccountType = "CHECKING" | "SAVINGS" | "WALLET" | "INVESTMENT";

export interface Account {
  id: number;
  name: string;
  type: AccountType;
  balance: number;
  color: string;
}

export interface AccountsResponse {
  totalBalance: number;
  accounts: Account[];
}
