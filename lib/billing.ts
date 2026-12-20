export const BANK_DETAILS = {
  holder: process.env.BANK_ACCOUNT_HOLDER ?? 'Prati Plati',
  bank: process.env.BANK_NAME ?? 'Komercijalna Banka',
  iban: process.env.BANK_IBAN ?? 'MK00 0000 0000 0000 000',
  currency: process.env.BANK_CURRENCY ?? 'EUR',
}

export function paymentReference(userId: string): string {
  return `PP-${userId.slice(-6).toUpperCase()}`
}
