"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  initialExpenses,
  loadStoredExpenses,
  saveStoredExpenses,
  type ExpenseCategory,
  type ExpenseRecord,
  type RecurringExpenseItem,
} from "@/data/expenses";
import {
  loadStoredAccountBalances,
  loadStoredTransactions,
  recordFinancialTransaction,
  saveStoredAccountBalances,
  saveStoredTransactions,
} from "@/data/accounts";
import { formatCurrency } from "@/lib/currency";
import Pagination from "@/components/common/Pagination";
import AddExpenseModal from "@/components/expenses/AddExpenseModal";
import ExpensesFilterBar, {
  type ExpensesSortBy,
} from "@/components/expenses/ExpensesFilterBar";
import ExpensesPageHeader from "@/components/expenses/ExpensesPageHeader";
import ExpensesStatsRow from "@/components/expenses/ExpensesStatsRow";
import ExpensesTable from "@/components/expenses/ExpensesTable";
import ViewExpenseModal from "@/components/expenses/ViewExpenseModal";
import RecurringExpensesChecklist from "@/components/expenses/RecurringExpensesChecklist";

export default function ExpensesWorkspace() {
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(initialExpenses);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [sortBy, setSortBy] = useState<ExpensesSortBy>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(null);
  const [quickPayCategory, setQuickPayCategory] = useState<ExpenseCategory | undefined>(undefined);
  const [quickPayAmount, setQuickPayAmount] = useState<number | undefined>(undefined);

  const [selectedExpense, setSelectedExpense] = useState<ExpenseRecord | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Hydrate from localStorage
  useEffect(() => {
    const stored = loadStoredExpenses();
    if (stored && stored.length > 0) {
      setExpenses(stored);
    }

    function handleSync() {
      setExpenses(loadStoredExpenses());
    }

    window.addEventListener("erp_expenses_updated", handleSync);
    return () => window.removeEventListener("erp_expenses_updated", handleSync);
  }, []);

  const isFiltered =
    searchTerm !== "" ||
    categoryFilter !== "all" ||
    paymentFilter !== "all" ||
    sortBy !== "newest";

  const filteredExpenses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return expenses.filter((e) => {
      const matchesSearch =
        !q ||
        e.voucherNo.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.spentBy.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.paymentMethod.toLowerCase().includes(q) ||
        (e.accountName && e.accountName.toLowerCase().includes(q)) ||
        e.amount.toString().includes(q);

      const matchesCat = categoryFilter === "all" || e.category === categoryFilter;
      const matchesPay = paymentFilter === "all" || e.paymentMethod === paymentFilter;

      return matchesSearch && matchesCat && matchesPay;
    });
  }, [expenses, searchTerm, categoryFilter, paymentFilter]);

  const sortedExpenses = useMemo(() => {
    const list = [...filteredExpenses];
    switch (sortBy) {
      case "newest":
        return list.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
      case "oldest":
        return list.sort((a, b) => a.dateISO.localeCompare(b.dateISO));
      case "amount-high":
        return list.sort((a, b) => b.amount - a.amount);
      case "amount-low":
        return list.sort((a, b) => a.amount - b.amount);
      default:
        return list;
    }
  }, [filteredExpenses, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedExpenses.length / pageSize));
  const validPage = Math.min(currentPage, totalPages);
  const paginatedExpenses = useMemo(() => {
    const start = (validPage - 1) * pageSize;
    return sortedExpenses.slice(start, start + pageSize);
  }, [sortedExpenses, validPage, pageSize]);

  function handleResetFilters() {
    setSearchTerm("");
    setCategoryFilter("all");
    setPaymentFilter("all");
    setSortBy("newest");
    setCurrentPage(1);
  }

  function handleAddOrUpdateExpense(record: ExpenseRecord, isEdit?: boolean) {
    let updated: ExpenseRecord[];
    if (isEdit) {
      updated = expenses.map((e) => (e.id === record.id ? record : e));
      setNotification(`Expense voucher ${record.voucherNo} updated and re-posted to ${record.accountName}.`);
    } else {
      updated = [record, ...expenses];

      // Mirror to Cash Book / Accounts Outflow
      recordFinancialTransaction({
        type: "Outflow",
        category: "Store Expense",
        accountName: record.accountName,
        description: `Expense: ${record.category} - ${record.description} (${record.expenseType})`,
        amount: record.amount,
        referenceNo: record.voucherNo,
        dateISO: record.dateISO,
      });

      setNotification(`Expense voucher ${record.voucherNo} recorded successfully! Cash balance deducted from ${record.accountName}.`);
    }

    setExpenses(updated);
    saveStoredExpenses(updated);
    setEditingExpense(null);
    setQuickPayCategory(undefined);
    setQuickPayAmount(undefined);
    setTimeout(() => setNotification(null), 5000);
  }

  function handleViewExpense(expense: ExpenseRecord) {
    setSelectedExpense(expense);
    setIsViewOpen(true);
  }

  function handlePrintExpense(expense: ExpenseRecord) {
    setSelectedExpense(expense);
    setIsViewOpen(true);
    setTimeout(() => window.print(), 300);
  }

  function handleEditExpense(expense: ExpenseRecord) {
    setEditingExpense(expense);
    setIsAddOpen(true);
  }

  function handleDeleteExpense(expense: ExpenseRecord) {
    const confirmed = window.confirm(
      `Are you sure you want to void expense voucher ${expense.voucherNo} (${formatCurrency(expense.amount)})? This will reverse the deduction in ${expense.accountName || "cash drawer"}.`
    );
    if (!confirmed) return;

    const updated = expenses.filter((e) => e.id !== expense.id);
    setExpenses(updated);
    saveStoredExpenses(updated);

    // Revert account balance
    const balances = loadStoredAccountBalances();
    const targetAccName = expense.accountName || (expense.paymentMethod === "Cash" ? "Cash in Hand (Counter Drawer)" : balances[0]?.name);
    const updatedBalances = balances.map((b) => {
      if (b.name === targetAccName) {
        return { ...b, balance: b.balance + expense.amount };
      }
      return b;
    });
    saveStoredAccountBalances(updatedBalances);

    // Remove or reverse from transactions
    const txns = loadStoredTransactions().filter((t) => t.referenceNo !== expense.voucherNo);
    saveStoredTransactions(txns);

    setNotification(`Expense voucher ${expense.voucherNo} voided. ${formatCurrency(expense.amount)} restored to ${targetAccName}.`);
    setTimeout(() => setNotification(null), 5000);
  }

  function handleQuickPayRecurring(item: RecurringExpenseItem) {
    setQuickPayCategory(item.category);
    setQuickPayAmount(item.typicalAmount);
    setEditingExpense(null);
    setIsAddOpen(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <ExpensesPageHeader
        onAddExpense={() => {
          setEditingExpense(null);
          setQuickPayCategory(undefined);
          setQuickPayAmount(undefined);
          setIsAddOpen(true);
        }}
      />

      {notification && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-xs animate-in fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* KPI Stats Row */}
      <ExpensesStatsRow
        expenses={expenses}
        onBusinessClick={() => {
          setCategoryFilter("all");
          setPaymentFilter("all");
          setSearchTerm("");
          document.getElementById("expenses-table")?.scrollIntoView({ behavior: "smooth" });
        }}
        onPersonalClick={() => {
          setCategoryFilter("Owner Personal Drawing");
          document.getElementById("expenses-table")?.scrollIntoView({ behavior: "smooth" });
        }}
        onCashClick={() => {
          setPaymentFilter("Cash");
          document.getElementById("expenses-table")?.scrollIntoView({ behavior: "smooth" });
        }}
        onDigitalClick={() => {
          setPaymentFilter("bKash");
          document.getElementById("expenses-table")?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* Monthly Recurring Expenses Checklist & Reminder */}
      <RecurringExpensesChecklist expenses={expenses} onQuickPay={handleQuickPayRecurring} />

      {/* Dynamic 1-Row Filter Toolbar */}
      <ExpensesFilterBar
        search={searchTerm}
        onSearchChange={(v) => {
          setSearchTerm(v);
          setCurrentPage(1);
        }}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={(v) => {
          setCategoryFilter(v);
          setCurrentPage(1);
        }}
        paymentFilter={paymentFilter}
        onPaymentFilterChange={(v) => {
          setPaymentFilter(v);
          setCurrentPage(1);
        }}
        sortBy={sortBy}
        onSortByChange={(v) => {
          setSortBy(v);
          setCurrentPage(1);
        }}
        expenses={sortedExpenses}
        isFiltered={isFiltered}
        onReset={handleResetFilters}
      />

      {/* Table Container Card */}
      <div id="expenses-table" className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <ExpensesTable
          expenses={paginatedExpenses}
          onView={handleViewExpense}
          onEdit={handleEditExpense}
          onPrint={handlePrintExpense}
          onDelete={handleDeleteExpense}
        />

        <div className="mt-4">
          <Pagination
            currentPage={validPage}
            onPageChange={setCurrentPage}
            pageSize={pageSize}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
            visibleCount={paginatedExpenses.length}
            totalCount={sortedExpenses.length}
            totalPages={totalPages}
            itemLabel="expenses"
            startIndex={paginatedExpenses.length > 0 ? (validPage - 1) * pageSize + 1 : 0}
          />
        </div>
      </div>

      <AddExpenseModal
        isOpen={isAddOpen}
        onClose={() => {
          setIsAddOpen(false);
          setEditingExpense(null);
          setQuickPayCategory(undefined);
          setQuickPayAmount(undefined);
        }}
        onSubmit={handleAddOrUpdateExpense}
        initialData={editingExpense}
        defaultCategory={quickPayCategory}
        defaultAmount={quickPayAmount}
      />

      <ViewExpenseModal
        isOpen={isViewOpen}
        expense={selectedExpense}
        onClose={() => setIsViewOpen(false)}
        onPrint={() => window.print()}
      />
    </div>
  );
}
