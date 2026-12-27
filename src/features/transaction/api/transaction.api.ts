import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type {
  ApiSuccessResponse,
  ClearTransactionsResultDto,
  CreateTransactionDto,
  ListTransactionsParams,
  PaginatedTransactionsDto,
  TransactionDto,
  TransactionSummaryDto,
  TransactionSummaryParams,
  UpdateTransactionDto,
} from '@/types/api.types';

export async function listTransactionsApi(
  params?: ListTransactionsParams,
): Promise<PaginatedTransactionsDto> {
  const response = await apiClient.get<
    ApiSuccessResponse<PaginatedTransactionsDto>
  >(endpoints.transactions.list, { params });
  return response.data.data;
}

export async function getTransactionSummaryApi(
  params: TransactionSummaryParams,
): Promise<TransactionSummaryDto> {
  const response = await apiClient.get<
    ApiSuccessResponse<TransactionSummaryDto>
  >(endpoints.transactions.summary, { params });
  return response.data.data;
}

export async function getTransactionApi(id: string): Promise<TransactionDto> {
  const response = await apiClient.get<ApiSuccessResponse<TransactionDto>>(
    endpoints.transactions.detail(id),
  );
  return response.data.data;
}

export async function createTransactionApi(
  input: CreateTransactionDto,
): Promise<TransactionDto> {
  const response = await apiClient.post<ApiSuccessResponse<TransactionDto>>(
    endpoints.transactions.create,
    input,
  );
  return response.data.data;
}

export async function updateTransactionApi(
  id: string,
  input: UpdateTransactionDto,
): Promise<TransactionDto> {
  const response = await apiClient.patch<ApiSuccessResponse<TransactionDto>>(
    endpoints.transactions.update(id),
    input,
  );
  return response.data.data;
}

export async function deleteTransactionApi(id: string): Promise<void> {
  await apiClient.delete<ApiSuccessResponse<null>>(
    endpoints.transactions.delete(id),
  );
}

export async function clearTransactionsApi(): Promise<ClearTransactionsResultDto> {
  const response = await apiClient.delete<
    ApiSuccessResponse<ClearTransactionsResultDto>
  >(endpoints.transactions.clear, {
    data: { confirmation: 'DELETE' },
  });
  return response.data.data;
}
