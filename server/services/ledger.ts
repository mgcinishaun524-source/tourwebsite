export type LedgerAccountCode =
  | 'gateway_clearing'
  | 'marketplace_commission_revenue'
  | 'supplier_settlement_clearing'
  | 'payment_processing_expense'
  | 'refund_reversal_clearing'
  | 'tax_liability_payable';

export interface LedgerJournalLine {
  accountCode: LedgerAccountCode;
  direction: 'debit' | 'credit';
  amountMinor: number;
  currencyCode: string;
  supplierId?: string | null;
}

export function validateBalancedJournalLines(
  lines: LedgerJournalLine[],
  expectedCurrency: string,
): { totalDebitsMinor: number; totalCreditsMinor: number } {
  if (lines.length < 2) {
    throw new Error('Double-entry journal requires at least two lines');
  }

  let totalDebitsMinor = 0;
  let totalCreditsMinor = 0;

  for (const line of lines) {
    if (!Number.isSafeInteger(line.amountMinor) || line.amountMinor <= 0) {
      throw new Error('All ledger entries require a positive integer amountMinor');
    }
    if (line.currencyCode !== expectedCurrency) {
      throw new Error(
        `Currency isolation violation: journal is ${expectedCurrency}, entry is ${line.currencyCode}`,
      );
    }
    if (line.direction === 'debit') {
      totalDebitsMinor += line.amountMinor;
    } else if (line.direction === 'credit') {
      totalCreditsMinor += line.amountMinor;
    } else {
      throw new Error(`Invalid ledger direction: ${String(line.direction)}`);
    }
  }

  if (totalDebitsMinor !== totalCreditsMinor) {
    throw new Error(
      `Unbalanced double-entry journal: debits (${totalDebitsMinor}) !== credits (${totalCreditsMinor})`,
    );
  }

  return { totalDebitsMinor, totalCreditsMinor };
}

export function buildPaymentCaptureJournalLines(params: {
  grossPaidMinor: number;
  commissionAmountMinor: number;
  supplierShareMinor: number;
  taxMinor?: number;
  currencyCode: string;
  supplierId: string;
}): LedgerJournalLine[] {
  const taxMinor = params.taxMinor ?? 0;
  const lines: LedgerJournalLine[] = [
    {
      accountCode: 'gateway_clearing',
      direction: 'debit',
      amountMinor: params.grossPaidMinor,
      currencyCode: params.currencyCode,
      supplierId: null,
    },
  ];

  if (params.commissionAmountMinor > 0) {
    lines.push({
      accountCode: 'marketplace_commission_revenue',
      direction: 'credit',
      amountMinor: params.commissionAmountMinor,
      currencyCode: params.currencyCode,
      supplierId: null,
    });
  }

  if (params.supplierShareMinor > 0) {
    lines.push({
      accountCode: 'supplier_settlement_clearing',
      direction: 'credit',
      amountMinor: params.supplierShareMinor,
      currencyCode: params.currencyCode,
      supplierId: params.supplierId,
    });
  }

  if (taxMinor > 0) {
    lines.push({
      accountCode: 'tax_liability_payable',
      direction: 'credit',
      amountMinor: taxMinor,
      currencyCode: params.currencyCode,
      supplierId: null,
    });
  }

  validateBalancedJournalLines(lines, params.currencyCode);
  return lines;
}

export function validateLedgerPostingContract(params: {
  journalType: 'payment_capture' | 'refund_reversal';
  currencyCode: string;
  bookingCurrencyCode: string;
  paymentCurrencyCode: string | null;
  refundCurrencyCode: string | null;
  paymentBookingId: string | null;
  refundBookingId: string | null;
  refundPaymentId: string | null;
  bookingId: string;
  paymentId: string | null;
  refundId: string | null;
  postedByRole: 'customer' | 'supplier' | 'operations' | 'content_manager' | 'finance' | 'admin' | 'super_admin' | null;
  trustedServiceRole: boolean;
}) {
  if (!params.trustedServiceRole && params.postedByRole == null) {
    throw new Error('Ledger posting requires a trusted service role or authorised actor');
  }

  if (params.postedByRole != null) {
    if (!['finance', 'admin', 'super_admin'].includes(params.postedByRole)) {
      throw new Error('Unauthorised ledger actor role');
    }
  }

  if (params.currencyCode !== params.bookingCurrencyCode) {
    throw new Error('Booking and journal currencies do not match');
  }
  if (params.paymentCurrencyCode !== null && params.paymentCurrencyCode !== params.currencyCode) {
    throw new Error('Payment and journal currencies do not match');
  }
  if (params.refundCurrencyCode !== null && params.refundCurrencyCode !== params.currencyCode) {
    throw new Error('Refund and journal currencies do not match');
  }

  if (params.journalType === 'payment_capture') {
    if (!params.paymentId || params.refundId) {
      throw new Error('Payment capture requires a payment and no refund');
    }
    if (params.paymentBookingId !== params.bookingId) {
      throw new Error('Payment does not belong to the referenced booking');
    }
  } else {
    if (!params.paymentId || !params.refundId) {
      throw new Error('Refund reversal requires payment and refund references');
    }
    if (params.refundBookingId !== params.bookingId || params.paymentBookingId !== params.bookingId) {
      throw new Error('Refund or payment does not belong to the referenced booking');
    }
    if (params.refundPaymentId !== params.paymentId) {
      throw new Error('Refund and payment references do not match');
    }
  }
}

export function validateIdempotentLedgerPost(params: {
  existing: {
    journalType: string;
    currencyCode: string;
    bookingId: string | null;
    paymentId: string | null;
    refundId: string | null;
  } | null;
  journalType: 'payment_capture' | 'refund_reversal';
  currencyCode: string;
  bookingId: string;
  paymentId: string | null;
  refundId: string | null;
}) {
  if (!params.existing) return;
  if (
    params.existing.journalType !== params.journalType
    || params.existing.currencyCode !== params.currencyCode
    || params.existing.bookingId !== params.bookingId
    || params.existing.paymentId !== params.paymentId
    || params.existing.refundId !== params.refundId
  ) {
    throw new Error('Duplicate journal reference contains conflicting parameters');
  }
}

export function buildRefundReversalJournalLines(params: {
  refundAmountMinor: number;
  commissionReversalMinor: number;
  supplierReversalMinor: number;
  currencyCode: string;
  supplierId: string;
}): LedgerJournalLine[] {
  const lines: LedgerJournalLine[] = [];

  if (params.commissionReversalMinor > 0) {
    lines.push({
      accountCode: 'marketplace_commission_revenue',
      direction: 'debit',
      amountMinor: params.commissionReversalMinor,
      currencyCode: params.currencyCode,
      supplierId: null,
    });
  }

  if (params.supplierReversalMinor > 0) {
    lines.push({
      accountCode: 'supplier_settlement_clearing',
      direction: 'debit',
      amountMinor: params.supplierReversalMinor,
      currencyCode: params.currencyCode,
      supplierId: params.supplierId,
    });
  }

  lines.push({
    accountCode: 'refund_reversal_clearing',
    direction: 'credit',
    amountMinor: params.refundAmountMinor,
    currencyCode: params.currencyCode,
    supplierId: null,
  });

  validateBalancedJournalLines(lines, params.currencyCode);
  return lines;
}
