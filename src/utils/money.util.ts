import { getCurrency } from '@/constants/currencies';
import { usePreferencesStore } from '@/store/preferences.store';

export function formatCents(cents: number, symbol: string): string {
  const absolute = Math.abs(cents);
  const major = Math.floor(absolute / 100);
  const remainder = absolute % 100;
  const sign = cents < 0 ? '-' : '';
  return `${symbol}${sign}${major}.${remainder.toString().padStart(2, '0')}`;
}

export function formatAmount(amount: string, symbol: string): string {
  return `${symbol}${amount}`;
}

export function useFormatMoney() {
  const currencyCode = usePreferencesStore((state) => state.currencyCode);
  const currency = getCurrency(currencyCode);

  return {
    currency,
    formatAmount: (amount: string) => formatAmount(amount, currency.symbol),
    formatCents: (cents: number) => formatCents(cents, currency.symbol),
    zeroAmount: formatAmount('0.00', currency.symbol),
  };
}
