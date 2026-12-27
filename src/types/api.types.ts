export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface UserDto {
  id: string;
  email: string;
  name: string | null;
}

export interface AuthResponseDto {
  user: UserDto;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResponseDto {
  accessToken: string;
  refreshToken: string;
}

export interface UserProfileDto {
  id: string;
  email: string;
  name: string | null;
  hasPassword: boolean;
  createdAt: string;
}

export type CategoryType = 'INCOME' | 'EXPENSE' | 'BORROW' | 'LENT';

export interface CategoryDto {
  id: string;
  name: string;
  type: CategoryType;
  icon: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryDto {
  name: string;
  type: CategoryType;
  icon?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  icon?: string;
}

export type TransactionType = CategoryType;

export interface TransactionCategoryDto {
  id: string;
  name: string;
  icon: string;
  type: CategoryType;
}

export interface TransactionDto {
  id: string;
  type: TransactionType;
  amountCents: number;
  amount: string;
  categoryId: string;
  category: TransactionCategoryDto;
  personName: string | null;
  date: string;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionDto {
  type: TransactionType;
  amount: string | number;
  categoryId: string;
  personName?: string | null;
  date: string;
  note?: string | null;
}

export interface UpdateTransactionDto {
  type?: TransactionType;
  amount?: string | number;
  categoryId?: string;
  personName?: string | null;
  date?: string;
  note?: string | null;
}

export interface ListTransactionsParams {
  type?: TransactionType;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedTransactionsDto {
  items: TransactionDto[];
  page: number;
  limit: number;
  total: number;
}

export interface TransactionSummaryDto {
  totalIncomeCents: number;
  totalExpenseCents: number;
  monthlySavingsCents: number;
  borrowCents: number;
  lentCents: number;
  totalBalanceCents: number;
  incomeCount: number;
  expenseCount: number;
  borrowCount: number;
  lentCount: number;
  totalIncome: string;
  totalExpense: string;
  monthlySavings: string;
  borrow: string;
  lent: string;
  totalBalance: string;
  startDate: string;
  endDate: string;
}

export interface TransactionSummaryParams {
  startDate: string;
  endDate: string;
}

export interface ClearTransactionsResultDto {
  deletedCount: number;
}

export interface DeleteAccountInput {
  password?: string;
  confirmation?: string;
}
