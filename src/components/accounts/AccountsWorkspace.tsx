"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Smartphone,
  Wallet,
} from "lucide-react";
import Pagination from "@/components/common/Pagination";
import {
  initialAccountBalances,
  initialTransactions,
  type AccountBalance,
  type CashTransaction,
  loadStoredAccountBalances,
  saveStoredAccountBalances,
  loadStoredTransactions,
  saveStoredTransactions,
} from "@/data/accounts";
import AccountsFilterBar, { type AccountsSortBy } from "@/components/accounts/AccountsFilterBar";
import AccountsPageHeader from "@/components/accounts/AccountsPageHeader";
import AccountsStatsRow from "@/components/accounts/AccountsStatsRow";
import LedgerReconciliationCard from "@/components/accounts/LedgerReconciliationCard";
import AddTransactionModal from "@/components/accounts/AddTransactionModal";
import CashBookTable from "@/components/accounts/CashBookTable";
import ViewTransactionModal from "@/components/accounts/ViewTransactionModal";
import DailyCashClosingModal from "@/components/accounts/DailyCashClosingModal";
import FundTransferModal from "@/components/accounts/FundTransferModal";
import { formatCurrency } from "@/lib/currency";

interface AccountsWorkspaceProps {
  initialTab?: "overview" | "payments" | "ledger";
}

export default function AccountsWorkspace({ initialTab = "overview" }: AccountsWorkspaceProps) {
  const isLedger = initialTab === "ledger";

  const [balances, setBalances] = useState<AccountBalance[]>(initialAccountBalances);
  const [transactions, setTransactions] = useState<CashTransaction[]>(initialTransactions);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [accountFilter, setAccountFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<AccountsSortBy>("newest");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isClosingOpen, setIsClosingOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [viewingTxn, setViewingTxn] = useState<CashTransaction | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Hydrate stored data and listen to background changes
  useEffect(() => {
    const loadedTxns = loadStoredTransactions();
    const loadedBalances = loadStoredAccountBalances();
    setTransactions(loadedTxns);
    setBalances(loadedBalances);

    function handleSync() {
      setTransactions(loadStoredTransactions());
      setBalances(loadStoredAccountBalances());
    }

    window.addEventListener("erp_accounts_updated", handleSync);
    window.addEventListener("erp_accounts_balances_updated", handleSync);
    return () => {
      window.removeEventListener("erp_accounts_updated", handleSync);
      window.removeEventListener("erp_accounts_balances_updated", handleSync);
    };
  }, []);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const isFiltered =
    searchTerm.trim().length > 0 ||
    typeFilter !== "all" ||
    accountFilter !== "all" ||
    categoryFilter !== "all" ||
    sortBy !== "newest";

  const filteredTransactions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = transactions.filter((t) => {
      const matchesSearch =
        !q ||
        t.txnNo.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.referenceNo && t.referenceNo.toLowerCase().includes(q)) ||
        t.amount.toString().includes(q);

      const matchesType = typeFilter === "all" || t.type === typeFilter;
      const matchesAccount = accountFilter === "all" || t.accountName === accountFilter;
      const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;

      return matchesSearch && matchesType && matchesAccount && matchesCategory;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "newest":
        sorted.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
        break;
      case "oldest":
        sorted.sort((a, b) => a.dateISO.localeCompare(b.dateISO));
        break;
      case "amount-high":
        sorted.sort((a, b) => b.amount - a.amount);
        break;
      case "amount-low":
        sorted.sort((a, b) => a.amount - b.amount);
        break;
    }

    return sorted;
  }, [transactions, searchTerm, typeFilter, accountFilter, categoryFilter, sortBy]);

  // Compute Running Balance forward chronologically
  const transactionsWithRunningBalance = useMemo(() => {
    let targetCurrentBalance = balances.reduce((sum, b) => sum + b.balance, 0);
    if (accountFilter !== "all") {
      const matched = balances.find((b) => b.name === accountFilter);
      if (matched) targetCurrentBalance = matched.balance;
    }

    const chronological = [...filteredTransactions].sort((a, b) => a.dateISO.localeCompare(b.dateISO));
    const totalNetChange = chronological.reduce((sum, t) => {
      return sum + (t.type === "Inflow" ? t.amount : -t.amount);
    }, 0);

    let running = targetCurrentBalance - totalNetChange;

    const withBalanceMap = new Map<string, number>();
    for (const t of chronological) {
      running += (t.type === "Inflow" ? t.amount : -t.amount);
      withBalanceMap.set(t.id, running);
    }

    return filteredTransactions.map((t) => ({
      ...t,
      runningBalance: withBalanceMap.get(t.id),
    }));
  }, [filteredTransactions, balances, accountFilter]);

  // Pagination computations
  const totalCount = transactionsWithRunningBalance.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * pageSize;
  const visibleTransactions = transactionsWithRunningBalance.slice(startIndex, startIndex + pageSize);

  function handleResetFilters() {
    setSearchTerm("");
    setTypeFilter("all");
    setAccountFilter("all");
    setCategoryFilter("all");
    setSortBy("newest");
    setCurrentPage(1);
  }

  function handleAddTransaction(txn: CashTransaction) {
    const updatedTxns = [txn, ...transactions];
    setTransactions(updatedTxns);
    saveStoredTransactions(updatedTxns);

    // Update account balances
    const updatedBalances = balances.map((b) => {
      if (b.name !== txn.accountName) return b;
      const delta = txn.type === "Inflow" ? txn.amount : -txn.amount;
      return { ...b, balance: b.balance + delta };
    });
    setBalances(updatedBalances);
    saveStoredAccountBalances(updatedBalances);

    setNotification(
      `Transaction ${txn.txnNo} recorded! ${txn.type} of ${formatCurrency(txn.amount)} updated in ${txn.accountName}.`
    );
    setTimeout(() => setNotification(null), 5000);
  }

  function handleDeleteTransaction(txn: CashTransaction) {
    const confirmed = window.confirm(
      `Are you sure you want to void and remove transaction ${txn.txnNo}?`
    );
    if (!confirmed) return;

    // Remove from transactions list
    const updatedTxns = transactions.filter((t) => t.id !== txn.id);
    setTransactions(updatedTxns);
    saveStoredTransactions(updatedTxns);

    // Reverse balance effect: Inflow reversed = -amount, Outflow reversed = +amount
    const updatedBalances = balances.map((b) => {
      if (b.name !== txn.accountName) return b;
      const delta = txn.type === "Inflow" ? -txn.amount : txn.amount;
      return { ...b, balance: b.balance + delta };
    });
    setBalances(updatedBalances);
    saveStoredAccountBalances(updatedBalances);

    if (viewingTxn?.id === txn.id) setViewingTxn(null);

    setNotification(
      `Transaction ${txn.txnNo} was voided and balance reverted in ${txn.accountName}.`
    );
    setTimeout(() => setNotification(null), 5000);
  }

  return (
    <div className="flex flex-col gap-6">
      <AccountsPageHeader
        onAddTransaction={() => setIsAddOpen(true)}
        onDailyClosing={() => setIsClosingOpen(true)}
        onFundTransfer={() => setIsTransferOpen(true)}
        title={isLedger ? "General Ledger" : "Accounts & Cash Book"}
        subtitle={
          isLedger
            ? "View comprehensive double-entry accounting transactions, debit/credit entries, and running balances."
            : "Manage cash registers, bank balances, customer inflows, vendor outflows, and general ledger."
        }
        breadcrumbItems={
          isLedger
            ? [
                { label: "Dashboard", href: "/dashboard" },
                { label: "Accounts", href: "/accounts" },
                { label: "General Ledger" },
              ]
            : [
                { label: "Dashboard", href: "/dashboard" },
                { label: "Accounts" },
              ]
        }
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-xs animate-in fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* KPI Stats Row */}
      <AccountsStatsRow
        balances={balances}
        transactions={transactions}
        onLiquidFundsClick={() => {
          document.getElementById("account-balances-grid")?.scrollIntoView({ behavior: "smooth" });
        }}
        onInflowsClick={() => {
          setTypeFilter("Inflow");
          document.getElementById("transactions-table")?.scrollIntoView({ behavior: "smooth" });
        }}
        onOutflowsClick={() => {
          setTypeFilter("Outflow");
          document.getElementById("transactions-table")?.scrollIntoView({ behavior: "smooth" });
        }}
        onNetCashClick={() => {
          setTypeFilter("all");
          document.getElementById("transactions-table")?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* Sub-ledger & Cash Book Reconciliation */}
      <LedgerReconciliationCard balances={balances} transactions={transactions} />

      {/* Account Balances Grid */}
      <div id="account-balances-grid" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {balances.map((acc) => (
          <div
            key={acc.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{acc.type}</span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                  acc.type === "Cash"
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-blue-50 text-blue-600"
                }`}
              >
                {acc.type === "Cash" ? (
                  <Wallet className="h-4 w-4" />
                ) : acc.type === "Bank" ? (
                  <Building2 className="h-4 w-4" />
                ) : (
                  <Smartphone className="h-4 w-4 text-pink-600" />
                )}
              </span>
            </div>
            <div className="mt-3">
              <h3 className="font-bold text-slate-900 text-sm truncate">{acc.name}</h3>
              {acc.accountNumber && (
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  No: {acc.accountNumber}
                </p>
              )}
              <p className="mt-2 text-xl font-bold text-slate-900">
                {formatCurrency(acc.balance)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Dynamic 1-Row Unified Search & Filter Toolbar */}
      <AccountsFilterBar
        search={searchTerm}
        onSearchChange={(v) => { setSearchTerm(v); setCurrentPage(1); }}
        typeFilter={typeFilter}
        onTypeFilterChange={(v) => { setTypeFilter(v); setCurrentPage(1); }}
        accountFilter={accountFilter}
        onAccountFilterChange={(v) => { setAccountFilter(v); setCurrentPage(1); }}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={(v) => { setCategoryFilter(v); setCurrentPage(1); }}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        balances={balances}
        transactions={filteredTransactions}
        isFiltered={isFiltered}
        onReset={handleResetFilters}
      />

      {/* Cash Book / General Ledger Table Card */}
      <div id="transactions-table" className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-slate-900">
              {isLedger ? "General Ledger Entries" : "Cash Book Register"}
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              {totalCount} records
            </span>
          </div>
        </div>

        <CashBookTable
          transactions={visibleTransactions}
          showRunningBalance={isLedger}
          onView={(t) => setViewingTxn(t)}
          onPrint={(t) => {
            setViewingTxn(t);
            setTimeout(() => window.print(), 300);
          }}
          onDelete={handleDeleteTransaction}
        />

        {/* Pagination */}
        <div className="mt-4">
          <Pagination
            currentPage={validPage}
            onPageChange={setCurrentPage}
            pageSize={pageSize}
            onPageSizeChange={(newSize) => { setPageSize(newSize); setCurrentPage(1); }}
            visibleCount={visibleTransactions.length}
            totalCount={totalCount}
            totalPages={totalPages}
            itemLabel="entries"
            startIndex={visibleTransactions.length > 0 ? startIndex + 1 : 0}
          />
        </div>
      </div>

      <AddTransactionModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleAddTransaction}
        accounts={balances.map((b) => b.name)}
      />

      {/* Transaction Details & Voucher Modal */}
      <ViewTransactionModal
        isOpen={!!viewingTxn}
        transaction={viewingTxn}
        onClose={() => setViewingTxn(null)}
        onPrint={() => window.print()}
      />

      {/* Daily Cash Drawer Closing Modal */}
      <DailyCashClosingModal
        isOpen={isClosingOpen}
        onClose={() => setIsClosingOpen(false)}
        onSuccess={(msg) => {
          setBalances(loadStoredAccountBalances());
          setTransactions(loadStoredTransactions());
          setNotification(msg);
          setTimeout(() => setNotification(null), 6000);
        }}
      />

      {/* Inter-Account Fund Transfer Modal */}
      <FundTransferModal
        isOpen={isTransferOpen}
        onClose={() => setIsTransferOpen(false)}
        onSuccess={(msg) => {
          setBalances(loadStoredAccountBalances());
          setTransactions(loadStoredTransactions());
          setNotification(msg);
          setTimeout(() => setNotification(null), 6000);
        }}
      />
    </div>
  );
}
