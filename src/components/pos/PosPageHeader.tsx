import CustomerPicker from "@/components/pos/CustomerPicker";
import type { Customer } from "@/data/pos";

interface PosPageHeaderProps {
  customers: Customer[];
  customerId: string;
  onSelectCustomer: (customerId: string) => void;
  onAddNewCustomerClick: (initialQuery?: string) => void;
  onQuickAddCustomer?: (name: string) => void;
}

export default function PosPageHeader({
  customers,
  customerId,
  onSelectCustomer,
  onAddNewCustomerClick,
  onQuickAddCustomer,
}: PosPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">POS - New Sale</h1>
        <p className="mt-1 text-sm text-slate-500">Quickly add products and create a sale invoice.</p>
      </div>

      <CustomerPicker
        customers={customers}
        customerId={customerId}
        onSelect={onSelectCustomer}
        onAddNewClick={onAddNewCustomerClick}
        onQuickAddCustomer={onQuickAddCustomer}
      />
    </div>
  );
}
