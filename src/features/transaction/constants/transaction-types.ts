import type { ComponentProps } from 'react';
import { Feather } from '@expo/vector-icons';
import type { TransactionType } from '@/types/api.types';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface TransactionTypeOption {
  value: TransactionType;
  label: string;
  description: string;
  icon: FeatherIconName;
  backgroundColor: string;
  iconColor: string;
  borderColor: string;
}

export const TRANSACTION_TYPE_OPTIONS: TransactionTypeOption[] = [
  {
    value: 'INCOME',
    label: 'Income',
    description: 'Money you received',
    icon: 'trending-up',
    backgroundColor: '#E8F7F0',
    iconColor: '#16A36A',
    borderColor: '#A8DFC4',
  },
  {
    value: 'EXPENSE',
    label: 'Expense',
    description: 'Money you spent',
    icon: 'trending-down',
    backgroundColor: '#FDF0F2',
    iconColor: '#E5485D',
    borderColor: '#F5C2CA',
  },
  {
    value: 'BORROW',
    label: 'Borrow',
    description: 'Money you borrowed',
    icon: 'download',
    backgroundColor: '#fffbeb',
    iconColor: '#d97706',
    borderColor: '#fde68a',
  },
  {
    value: 'LENT',
    label: 'Lent',
    description: 'Money you lent out',
    icon: 'upload',
    backgroundColor: '#F0FDFA',
    iconColor: '#0F766E',
    borderColor: '#99F6E4',
  },
];

export function getTransactionTypeOption(
  type: TransactionType,
): TransactionTypeOption {
  const option = TRANSACTION_TYPE_OPTIONS.find((item) => item.value === type);
  if (!option) {
    throw new Error(`Unknown transaction type: ${type}`);
  }
  return option;
}
