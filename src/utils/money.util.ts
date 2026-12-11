export function formatCentsAsEuro(cents: number): string {
  const absolute = Math.abs(cents);
  const euros = Math.floor(absolute / 100);
  const remainder = absolute % 100;
  const sign = cents < 0 ? '-' : '';
  return `€${sign}${euros}.${remainder.toString().padStart(2, '0')}`;
}

export function formatEuroAmount(amount: string): string {
  return `€${amount}`;
}
