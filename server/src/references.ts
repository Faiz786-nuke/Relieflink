import { randomBytes } from 'node:crypto';

const code = (bytes: number) => randomBytes(bytes).toString('hex').toUpperCase();

export const newReceiptId = (paidAt = new Date()) => `TR-${paidAt.getUTCFullYear()}-${code(5)}`;
export const newRequestReference = () => `RQ-${code(5)}`;
export const newLedgerRef = () => `0x${randomBytes(8).toString('hex')}`;
