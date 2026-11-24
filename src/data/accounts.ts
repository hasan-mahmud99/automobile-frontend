export interface AccountBalance {
  id: string;
  name: string;
  type: "Cash" | "Bank" | "Mobile Money";
  accountNumber?: string;
  balance: number;
}

export interface CashTransaction {
  id: string;
  txnNo: string;
  dateISO: string;
  date: string;
  type: "Inflow" | "Outflow";
  category:
    | "Sales Revenue"
    | "Customer Due Collection"
    | "Customer Advance Deposit"
    | "Supplier Payment"
    | "Supplier Advance Payment"
    | "Opening Balance Adjustment"
    | "Store Expense"
    | "Customer Refund"
    | "Capital / Owner Deposit"
    | "Bank Withdrawal"
    | "Fund Transfer"
    | "Cash Drawer Reconciliation"
    | "Other Income";
  accountName: string;
  description: string;
  amount: number;
  referenceNo?: string;
}

export const initialAccountBalances: AccountBalance[] = [
  {
    id: "acc-cash",
    name: "Cash in Hand (Counter Drawer)",
    type: "Cash",
    balance: 48500,
  },
  {
    id: "acc-citybank",
    name: "City Bank (A/C: 1102938475)",
    type: "Bank",
    accountNumber: "1102938475",
    balance: 245000,
  },
  {
    id: "acc-bkash",
    name: "bKash Merchant (01712-345678)",
    type: "Mobile Money",
    accountNumber: "01712-345678",
    balance: 32400,
  },
  {
    id: "acc-nagad",
    name: "Nagad Business (01812-987654)",
    type: "Mobile Money",
    accountNumber: "01812-987654",
    balance: 18200,
  },
];

export const initialTransactions: CashTransaction[] = [
  {
    id: "txn-01",
    txnNo: "TXN-2024-101",
    dateISO: "2024-11-24",
    date: "24 Nov 2024",
    type: "Inflow",
    category: "Sales Revenue",
    accountName: "Cash in Hand (Counter Drawer)",
    description: "Counter sales cash collections for POS invoices",
    amount: 8450,
    referenceNo: "POS-DAY-24",
  },
  {
    id: "txn-02",
    txnNo: "TXN-2024-102",
    dateISO: "2024-11-24",
    date: "24 Nov 2024",
    type: "Outflow",
    category: "Store Expense",
    accountName: "Cash in Hand (Counter Drawer)",
    description: "Daily customer & staff tea and courier charges",
    amount: 1030,
    referenceNo: "EXP-2024-001",
  },
  {
    id: "txn-03",
    txnNo: "TXN-2024-103",
    dateISO: "2024-11-23",
    date: "23 Nov 2024",
    type: "Inflow",
    category: "Customer Due Collection",
    accountName: "bKash Merchant (01712-345678)",
    description: "Partial receivable payment from Rahim Autos",
    amount: 15000,
    referenceNo: "DUE-COL-089",
  },
  {
    id: "txn-04",
    txnNo: "TXN-2024-104",
    dateISO: "2024-11-22",
    date: "22 Nov 2024",
    type: "Outflow",
    category: "Supplier Payment",
    accountName: "City Bank (A/C: 1102938475)",
    description: "Paid Dhaka Motors Ltd for bill BILL-2024-089",
    amount: 10000,
    referenceNo: "BILL-2024-089",
  },
  {
    id: "txn-05",
    txnNo: "TXN-2024-105",
    dateISO: "2024-11-21",
    date: "21 Nov 2024",
    type: "Inflow",
    category: "Sales Revenue",
    accountName: "City Bank (A/C: 1102938475)",
    description: "Wholesale spare parts delivery to Sohan Motors",
    amount: 29600,
    referenceNo: "INV-WS-441",
  },
  {
    id: "txn-06",
    txnNo: "TXN-2024-106",
    dateISO: "2024-11-20",
    date: "20 Nov 2024",
    type: "Outflow",
    category: "Customer Refund",
    accountName: "Cash in Hand (Counter Drawer)",
    description: "Refund for returned brake pad (SL-000125)",
    amount: 700,
    referenceNo: "SR-000101",
  },
];

export const ACCOUNTS_TRANSACTIONS_STORAGE_KEY = "partspro_accounts_transactions_v1";
export const ACCOUNTS_BALANCES_STORAGE_KEY = "partspro_accounts_balances_v1";

export function loadStoredAccountBalances(): AccountBalance[] {
  if (typeof window === "undefined") return initialAccountBalances;
  try {
    const raw = localStorage.getItem(ACCOUNTS_BALANCES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNTS_BALANCES_STORAGE_KEY, JSON.stringify(initialAccountBalances));
      return initialAccountBalances;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialAccountBalances;
    return parsed;
  } catch {
    return initialAccountBalances;
  }
}

export function saveStoredAccountBalances(balances: AccountBalance[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ACCOUNTS_BALANCES_STORAGE_KEY, JSON.stringify(balances));
    window.dispatchEvent(new CustomEvent("erp_accounts_balances_updated", { detail: balances }));
  } catch (err) {
    console.error("Failed to save account balances:", err);
  }
}

export function loadStoredTransactions(): CashTransaction[] {
  if (typeof window === "undefined") return initialTransactions;
  try {
    const raw = localStorage.getItem(ACCOUNTS_TRANSACTIONS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNTS_TRANSACTIONS_STORAGE_KEY, JSON.stringify(initialTransactions));
      return initialTransactions;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return initialTransactions;
    return parsed;
  } catch {
    return initialTransactions;
  }
}

export function saveStoredTransactions(transactions: CashTransaction[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ACCOUNTS_TRANSACTIONS_STORAGE_KEY, JSON.stringify(transactions));
    window.dispatchEvent(new CustomEvent("erp_accounts_updated", { detail: transactions }));
  } catch (err) {
    console.error("Failed to save cash transactions:", err);
  }
}

export interface RecordTransactionParams {
  type: "Inflow" | "Outflow";
  category: CashTransaction["category"];
  accountName?: string;
  description: string;
  amount: number;
  referenceNo?: string;
  dateISO?: string;
}

export function recordFinancialTransaction(params: RecordTransactionParams): CashTransaction | null {
  if (typeof window === "undefined" || !params.amount || params.amount <= 0) return null;
  try {
    const balances = loadStoredAccountBalances();
    // Resolve payment method to target account name
    let accName = params.accountName || "Cash in Hand (Counter Drawer)";
    const lower = accName.toLowerCase();
    let targetAcc = balances.find((b) => {
      const bLower = b.name.toLowerCase();
      if (lower.includes("cash") && bLower.includes("cash")) return true;
      if (lower.includes("bkash") && bLower.includes("bkash")) return true;
      if (lower.includes("nagad") && bLower.includes("nagad")) return true;
      if ((lower.includes("bank") || lower.includes("card") || lower.includes("pos") || lower.includes("city")) && bLower.includes("bank")) return true;
      return bLower.includes(lower);
    });

    if (!targetAcc) {
      targetAcc = balances[0] || initialAccountBalances[0];
    }

    // Update balance
    const delta = params.type === "Inflow" ? Math.round(params.amount) : -Math.round(params.amount);
    const updatedBalances = balances.map((b) => {
      if (b.id === targetAcc!.id) {
        return { ...b, balance: b.balance + delta };
      }
      return b;
    });
    saveStoredAccountBalances(updatedBalances);

    // Create CashTransaction
    const txns = loadStoredTransactions();
    const today = new Date();
    const dateISO = params.dateISO || today.toISOString().split("T")[0];
    const dateLabel = today.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const txnNo = `TXN-${today.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newTxn: CashTransaction = {
      id: `txn-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      txnNo,
      dateISO,
      date: dateLabel,
      type: params.type,
      category: params.category,
      accountName: targetAcc.name,
      description: params.description,
      amount: Math.round(params.amount),
      referenceNo: params.referenceNo || txnNo,
    };

    const updatedTxns = [newTxn, ...txns];
    saveStoredTransactions(updatedTxns);
    return newTxn;
  } catch (err) {
    console.error("Failed to record financial transaction:", err);
    return null;
  }
}

export interface TransferFundsParams {
  fromAccountName: string;
  toAccountName: string;
  amount: number;
  notes?: string;
  referenceNo?: string;
}

export function transferFunds(params: TransferFundsParams): {
  success: boolean;
  message: string;
  fromTxn?: CashTransaction;
  toTxn?: CashTransaction;
} {
  if (params.amount <= 0) {
    return { success: false, message: "Transfer amount must be greater than zero." };
  }
  if (params.fromAccountName === params.toAccountName) {
    return { success: false, message: "Source and destination accounts must be different." };
  }

  const balances = loadStoredAccountBalances();
  const fromAcc = balances.find((b) => b.name === params.fromAccountName);
  const toAcc = balances.find((b) => b.name === params.toAccountName);

  if (!fromAcc || !toAcc) {
    return { success: false, message: "Selected accounts not found." };
  }

  if (fromAcc.balance < params.amount) {
    return {
      success: false,
      message: `Insufficient balance in ${fromAcc.name}. Available: ৳${fromAcc.balance.toLocaleString()}`,
    };
  }

  // Deduct from fromAcc and add to toAcc
  const updatedBalances = balances.map((b) => {
    if (b.id === fromAcc.id) return { ...b, balance: b.balance - params.amount };
    if (b.id === toAcc.id) return { ...b, balance: b.balance + params.amount };
    return b;
  });
  saveStoredAccountBalances(updatedBalances);

  const today = new Date();
  const dateISO = today.toISOString().split("T")[0];
  const dateLabel = today.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const ref = params.referenceNo || `TRF-${Math.floor(100000 + Math.random() * 900000)}`;

  // Outflow transaction
  const outTxn: CashTransaction = {
    id: `txn-trf-out-${Date.now()}`,
    txnNo: `TXN-${today.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    dateISO,
    date: dateLabel,
    type: "Outflow",
    category: "Fund Transfer",
    accountName: fromAcc.name,
    description: `Transfer out to ${toAcc.name}. ${params.notes || ""}`.trim(),
    amount: params.amount,
    referenceNo: ref,
  };

  // Inflow transaction
  const inTxn: CashTransaction = {
    id: `txn-trf-in-${Date.now() + 1}`,
    txnNo: `TXN-${today.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    dateISO,
    date: dateLabel,
    type: "Inflow",
    category: "Fund Transfer",
    accountName: toAcc.name,
    description: `Transfer in from ${fromAcc.name}. ${params.notes || ""}`.trim(),
    amount: params.amount,
    referenceNo: ref,
  };

  const currentTxns = loadStoredTransactions();
  saveStoredTransactions([outTxn, inTxn, ...currentTxns]);

  return {
    success: true,
    message: `Transferred ৳${params.amount.toLocaleString()} from ${fromAcc.name} to ${toAcc.name} successfully.`,
    fromTxn: outTxn,
    toTxn: inTxn,
  };
}

export interface ReconcileDailyCashParams {
  accountName?: string;
  physicalCount: number;
  reconciledBy: string;
  notes?: string;
}

export function reconcileDailyCash(params: ReconcileDailyCashParams): {
  success: boolean;
  systemBalance: number;
  physicalCount: number;
  discrepancy: number;
  status: "Balanced" | "Surplus" | "Shortage";
  message: string;
  adjustmentTxn?: CashTransaction;
} {
  const balances = loadStoredAccountBalances();
  const targetAcc =
    (params.accountName ? balances.find((b) => b.name === params.accountName) : null) ||
    balances.find((b) => b.type === "Cash") ||
    balances[0];

  if (!targetAcc) {
    return {
      success: false,
      systemBalance: 0,
      physicalCount: params.physicalCount,
      discrepancy: 0,
      status: "Balanced",
      message: "Cash account not found.",
    };
  }

  const systemBalance = targetAcc.balance;
  const counted = Math.round(params.physicalCount);
  const discrepancy = counted - systemBalance; // Positive = Surplus, Negative = Shortage

  // Set account balance to physical reality
  const updatedBalances = balances.map((b) => {
    if (b.id === targetAcc.id) {
      return { ...b, balance: counted };
    }
    return b;
  });
  saveStoredAccountBalances(updatedBalances);

  let adjTxn: CashTransaction | undefined;
  if (discrepancy !== 0) {
    const isSurplus = discrepancy > 0;
    const today = new Date();
    const dateISO = today.toISOString().split("T")[0];
    const dateLabel = today.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const txnNo = `TXN-REC-${today.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    adjTxn = {
      id: `txn-rec-${Date.now()}`,
      txnNo,
      dateISO,
      date: dateLabel,
      type: isSurplus ? "Inflow" : "Outflow",
      category: "Cash Drawer Reconciliation",
      accountName: targetAcc.name,
      description: `Daily Drawer Closing by ${params.reconciledBy}: ${isSurplus ? "Cash Surplus (অতিরিক্ত)" : "Cash Shortage (ঘাটতি)"} ৳${Math.abs(discrepancy).toLocaleString()}. ${params.notes || ""}`.trim(),
      amount: Math.abs(discrepancy),
      referenceNo: `REC-${today.toISOString().slice(0, 10)}`,
    };

    const currentTxns = loadStoredTransactions();
    saveStoredTransactions([adjTxn, ...currentTxns]);
  }

  const status = discrepancy === 0 ? "Balanced" : discrepancy > 0 ? "Surplus" : "Shortage";
  const message =
    discrepancy === 0
      ? `Cash drawer closed successfully! System balance matches physical cash (৳${counted.toLocaleString()}).`
      : discrepancy > 0
      ? `Cash drawer closed. Cash Surplus of ৳${discrepancy.toLocaleString()} recorded and adjusted in accounts.`
      : `Cash drawer closed. Cash Shortage of ৳${Math.abs(discrepancy).toLocaleString()} recorded and adjusted in accounts.`;

  return {
    success: true,
    systemBalance,
    physicalCount: counted,
    discrepancy,
    status,
    message,
    adjustmentTxn: adjTxn,
  };
}


