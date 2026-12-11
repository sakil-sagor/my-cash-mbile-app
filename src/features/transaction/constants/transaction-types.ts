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
    backgroundColor: '#ecfdf5',
    iconColor: '#059669',
    borderColor: '#a7f3d0',
  },
  {
    value: 'EXPENSE',
    label: 'Expense',
    description: 'Money you spent',
    icon: 'trending-down',
    backgroundColor: '#fff1f2',
    iconColor: '#e11d48',
    borderColor: '#fecdd3',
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
    backgroundColor: '#eef2ff',
    iconColor: '#4f46e5',
    borderColor: '#c7d2fe',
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
