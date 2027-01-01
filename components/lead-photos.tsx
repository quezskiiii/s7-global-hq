"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface LeadPhotoRef { id: number; kind: string; }
const KIND_LABEL: Record<string, string> = { customer: "Customer", before: "Before", after: "After" };

/** Owner-only labeled photos with in-page lightbox (authed route). */
export function LeadPhotos({ photos, photoIds }: { photos?: LeadPhotoRef[]; photoIds?: number[] }) {
  const list: LeadPhotoRef[] = photos ?? (photoIds ?? []).map((id) => ({ id, kind: "customer" }));
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((v) => (v === null ? v : (v + 1) % list.length));
      if (e.key === "ArrowLeft") setOpen((v) => (v === null ? v : (v - 1 + list.length) % list.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, list.length]);
  if (list.length === 0) return null;
  const current = open !== null ? list[open] : undefined;
  return (
    <div className="grid gap-1.5">
      <p className="text-sm text-slate-400">Photos ({list.length}) — tap to view full size</p>
      <ul className="grid grid-cols-4 gap-2">
        {list.map((photo, i) => (
          <li key={photo.id} className="relative">
            <button type="button" onClick={() => setOpen(i)} className="block w-full" aria-label={`View ${KIND_LABEL[photo.kind] ?? photo.kind} photo ${i + 1}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/photos/${photo.id}`} alt={`${KIND_LABEL[photo.kind] ?? photo.kind} photo ${i + 1}`} loading="lazy" className="h-20 w-full rounded-lg border border-slate-700 bg-slate-900 object-cover transition hover:border-cyan-400" />
            </button>
            <span className="absolute bottom-1 left-1 rounded bg-slate-950/80 px-1.5 py-0.5 text-[11px] font-semibold text-cyan-200">{KIND_LABEL[photo.kind] ?? photo.kind}</span>
          </li>
        ))}
      </ul>
      {current && open !== null && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/90 p-4" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setOpen(null)}>
          <div className="grid max-h-full gap-2" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/photos/${current.id}`} alt={`${KIND_LABEL[current.kind] ?? current.kind} photo`} className="max-h-[80vh] w-auto rounded-xl object-contain" />
            <div className="flex items-center justify-between text-sm text-slate-200">
              <button type="button" aria-label="Previous photo" onClick={() => setOpen((open - 1 + list.length) % list.length)} className="rounded-lg border border-slate-600 p-2"><ChevronLeft className="h-5 w-5" /></button>
              <span>{KIND_LABEL[current.kind] ?? current.kind} · {open + 1}/{list.length}</span>
              <button type="button" aria-label="Next photo" onClick={() => setOpen((open + 1) % list.length)} className="rounded-lg border border-slate-600 p-2"><ChevronRight className="h-5 w-5" /></button>
              <button type="button" aria-label="Close photo viewer" onClick={() => setOpen(null)} className="rounded-lg border border-slate-600 p-2"><X className="h-5 w-5" /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
