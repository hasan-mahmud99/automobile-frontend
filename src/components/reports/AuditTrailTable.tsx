"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Clock,
  Edit,
  Eye,
  FileText,
  Lock,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  loadStoredAuditLogs,
  type AuditAction,
  type AuditLogEntry,
} from "@/data/audit";

export default function AuditTrailTable() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");

  useEffect(() => {
    setLogs(loadStoredAuditLogs());

    function handleSync() {
      setLogs(loadStoredAuditLogs());
    }

    window.addEventListener("erp_audit_logs_updated", handleSync);
    return () => window.removeEventListener("erp_audit_logs_updated", handleSync);
  }, []);

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return logs.filter((log) => {
      const matchesSearch =
        !q ||
        log.referenceNo.toLowerCase().includes(q) ||
        log.entityType.toLowerCase().includes(q) ||
        log.performedBy.toLowerCase().includes(q) ||
        log.reason.toLowerCase().includes(q) ||
        (log.notes && log.notes.toLowerCase().includes(q));

      const matchesAction = actionFilter === "all" || log.action === actionFilter;
      return matchesSearch && matchesAction;
    });
  }, [logs, searchTerm, actionFilter]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Header */}
      <div className="border-b border-slate-100 bg-slate-50/70 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                লেনদেন সংশোধন ও অডিট হিস্টোরি (Immutable Audit Trail &amp; Activity Log)
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                অপরিবর্তনযোগ্য লগ
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              পুরোনো লেনদেন এডিট, ডিলিট, ভয়েড বা ব্যালেন্স সমন্বয় করলে আগের মান এবং নতুন মানসহ স্থায়ী অডিট রেকর্ড।
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-xl">
            {logs.length}টি সংরক্ষিত অডিট রেকর্ড
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-b border-slate-100 bg-white">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by reference #, entity, user, reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-200 py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">সকল অডিট অ্যাকশন</option>
            <option value="EDIT">EDIT (সংশোধন)</option>
            <option value="DELETE">DELETE (মুছে ফেলা)</option>
            <option value="VOID">VOID (বাতিল)</option>
            <option value="BALANCE_ADJUST">BALANCE_ADJUST (জের সংশোধন)</option>
            <option value="RECONCILE">RECONCILE (ক্যাশ ক্লোজিং)</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[840px] text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500">
              <th className="py-3 px-4">তারিখ ও সময়</th>
              <th className="py-3 px-4">অ্যাকশন</th>
              <th className="py-3 px-4">এনটিটি ও রেফারেন্স</th>
              <th className="py-3 px-4">সম্পাদনকারী (User)</th>
              <th className="py-3 px-4">সংশোধনের সুনির্দিষ্ট কারণ</th>
              <th className="py-3 px-4">পূর্বের মান vs নতুন মান (Audit Diffs)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition text-xs">
                  <td className="py-3 px-4 whitespace-nowrap text-slate-500">
                    <span className="font-semibold text-slate-800 block">
                      {log.timestampLabel}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {log.action === "EDIT" ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-blue-100 px-2 py-0.5 text-blue-800 font-bold">
                        <Edit className="h-3 w-3" /> EDIT
                      </span>
                    ) : log.action === "DELETE" || log.action === "VOID" ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-rose-800 font-bold">
                        <Trash2 className="h-3 w-3" /> {log.action}
                      </span>
                    ) : log.action === "BALANCE_ADJUST" ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-amber-800 font-bold">
                        <Scale className="h-3 w-3" /> ADJUST
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-emerald-800 font-bold">
                        <ShieldCheck className="h-3 w-3" /> {log.action}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-900 block">{log.entityType}</span>
                    <span className="font-mono text-slate-500 text-[11px]">{log.referenceNo}</span>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800 whitespace-nowrap">
                    {log.performedBy}
                  </td>
                  <td className="py-3 px-4 max-w-xs">
                    <span className="font-semibold text-slate-900 block">{log.reason}</span>
                    {log.notes && <span className="text-slate-500 text-[11px] block">{log.notes}</span>}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-col gap-1 text-[11px] font-mono">
                      {log.oldValues && (
                        <div className="rounded bg-rose-50 border border-rose-100 px-2 py-0.5 text-rose-800">
                          <span className="font-semibold text-rose-900">Before: </span>
                          {JSON.stringify(log.oldValues).replace(/["{}]/g, "")}
                        </div>
                      )}
                      {log.newValues && (
                        <div className="rounded bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-emerald-800">
                          <span className="font-semibold text-emerald-900">After: </span>
                          {JSON.stringify(log.newValues).replace(/["{}]/g, "")}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  কোনো অডিট রেকর্ড পাওয়া যায়নি।
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
