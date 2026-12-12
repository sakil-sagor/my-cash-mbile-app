export interface CurrencyOption {
  code: string;
  symbol: string;
  name: string;
}

export const DEFAULT_CURRENCY_CODE = 'EUR';

export const CURRENCIES: CurrencyOption[] = [
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
];

const CURRENCY_BY_CODE = new Map(
  CURRENCIES.map((currency) => [currency.code, currency]),
);

export function getCurrency(code: string): CurrencyOption {
  return (
    CURRENCY_BY_CODE.get(code) ??
    CURRENCY_BY_CODE.get(DEFAULT_CURRENCY_CODE) ??
    CURRENCIES[0]!
  );
}

export function isSupportedCurrencyCode(code: string): boolean {
  return CURRENCY_BY_CODE.has(code);
}
