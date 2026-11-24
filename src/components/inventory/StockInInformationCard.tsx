import { Calendar } from "lucide-react";
import PurchaseOrderPicker from "@/components/inventory/PurchaseOrderPicker";
import type { PurchaseOrderRecord } from "@/data/purchaseOrders";

interface StockInInformationCardProps {
  purchaseOrders: PurchaseOrderRecord[];
  selectedPurchaseOrder: PurchaseOrderRecord;
  onSelectPurchaseOrder: (purchaseOrder: PurchaseOrderRecord) => void;
}

const readOnlyFieldClassName =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700";
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function StockInInformationCard({
  purchaseOrders,
  selectedPurchaseOrder,
  onSelectPurchaseOrder,
}: StockInInformationCardProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <label className={labelClassName}>
          Select Purchase Order <span className="text-red-500">*</span>
        </label>
        <PurchaseOrderPicker
          purchaseOrders={purchaseOrders}
          selectedPurchaseOrder={selectedPurchaseOrder}
          onSelect={onSelectPurchaseOrder}
        />
      </div>

      <div>
        <span className={labelClassName}>Supplier</span>
        <p className={readOnlyFieldClassName}>{selectedPurchaseOrder.supplierName}</p>
      </div>

      <div>
        <span className={labelClassName}>PO Date</span>
        <p className={`${readOnlyFieldClassName} flex items-center justify-between gap-2`}>
          {selectedPurchaseOrder.poDate}
          <Calendar className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
        </p>
      </div>

      <div>
        <span className={labelClassName}>Expected Delivery</span>
        <p className={`${readOnlyFieldClassName} flex items-center justify-between gap-2`}>
          {selectedPurchaseOrder.expectedDelivery}
          <Calendar className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={2} />
        </p>
      </div>
    </div>
  );
}
