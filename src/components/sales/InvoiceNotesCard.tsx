"use client";

import { Pencil, StickyNote } from "lucide-react";
import { useState } from "react";

interface InvoiceNotesCardProps {
  notes: string;
  onSave: (notes: string) => void;
}

export default function InvoiceNotesCard({ notes, onSave }: InvoiceNotesCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(notes);

  function handleSave() {
    onSave(draft.trim());
    setIsEditing(false);
  }

  function handleCancel() {
    setDraft(notes);
    setIsEditing(false);
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <StickyNote className="h-5 w-5" strokeWidth={2} />
          </span>
          <div className="flex-1">
            <h2 className="text-base font-bold text-slate-900">Notes</h2>
            {isEditing ? (
              <div className="mt-2 flex flex-col gap-2">
                <textarea
                  rows={3}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Add a note about this invoice..."
                  className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-1 text-sm text-slate-500">{notes || "No additional notes."}</p>
            )}
          </div>
        </div>
        {!isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
            Edit
          </button>
        )}
      </div>
    </div>
  );
}
