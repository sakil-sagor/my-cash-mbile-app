import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createTransactionApi,
  deleteTransactionApi,
  getTransactionSummaryApi,
  listTransactionsApi,
  updateTransactionApi,
} from '../api/transaction.api';
import type {
  CreateTransactionDto,
  ListTransactionsParams,
  TransactionSummaryParams,
  UpdateTransactionDto,
} from '@/types/api.types';

export const transactionKeys = {
  all: ['transactions'] as const,
  list: (params?: ListTransactionsParams) =>
    ['transactions', 'list', params ?? {}] as const,
  summary: (params: TransactionSummaryParams) =>
    ['transactions', 'summary', params] as const,
  detail: (id: string) => ['transactions', 'detail', id] as const,
};

export function useTransactions(params?: ListTransactionsParams) {
  return useQuery({
    queryKey: transactionKeys.list(params),
    queryFn: () => listTransactionsApi(params),
  });
}

export function useTransactionSummary(params: TransactionSummaryParams) {
  return useQuery({
    queryKey: transactionKeys.summary(params),
    queryFn: () => getTransactionSummaryApi(params),
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTransactionDto) => createTransactionApi(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: transactionKeys.all });
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateTransactionDto;
    }) => updateTransactionApi(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: transactionKeys.all });
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTransactionApi(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: transactionKeys.all });
    },
  });
}
