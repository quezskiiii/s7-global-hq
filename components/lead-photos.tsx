"use client";

/** Owner-only customer photo thumbnails (served via authed route). */
export function LeadPhotos({ photoIds }: { photoIds: number[] }) {
  if (photoIds.length === 0) return null;
  return (
    <div className="grid gap-1.5">
      <p className="text-sm text-slate-400">
        Customer photos ({photoIds.length}) — tap to view full size
      </p>
      <ul className="grid grid-cols-4 gap-2">
        {photoIds.map((id, i) => (
          <li key={id}>
            <a href={`/api/photos/${id}`} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/photos/${id}`}
                alt={`Customer photo ${i + 1}`}
                loading="lazy"
                className="h-20 w-full rounded-lg border border-slate-700 bg-slate-900 object-cover transition hover:border-cyan-400"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
