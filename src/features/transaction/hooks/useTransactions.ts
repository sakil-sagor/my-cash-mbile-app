import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  clearTransactionsApi,
  createTransactionApi,
  deleteTransactionApi,
  getTransactionApi,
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
  infinite: (params?: Omit<ListTransactionsParams, 'page'>) =>
    ['transactions', 'infinite', params ?? {}] as const,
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

export function useInfiniteTransactions(
  params?: Omit<ListTransactionsParams, 'page'>,
) {
  const limit = params?.limit ?? 20;

  return useInfiniteQuery({
    queryKey: transactionKeys.infinite(params),
    queryFn: ({ pageParam }) =>
      listTransactionsApi({
        ...params,
        page: pageParam,
        limit,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.limit;
      if (loaded >= lastPage.total) {
        return undefined;
      }
      return lastPage.page + 1;
    },
  });
}

export function useTransactionSummary(params: TransactionSummaryParams) {
  return useQuery({
    queryKey: transactionKeys.summary(params),
    queryFn: () => getTransactionSummaryApi(params),
  });
}

export function useTransaction(id: string) {
  return useQuery({
    queryKey: transactionKeys.detail(id),
    queryFn: () => getTransactionApi(id),
    enabled: id.length > 0,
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
    onSuccess: async (_result, id) => {
      queryClient.removeQueries({ queryKey: transactionKeys.detail(id) });
      await queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'transactions' && query.queryKey[1] !== 'detail',
      });
    },
  });
}

export function useClearTransactions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => clearTransactionsApi(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: transactionKeys.all });
    },
  });
}
