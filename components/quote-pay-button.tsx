"use client";

import { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { formatCents } from "@/lib/utils";

/** Accept-quote + pay-deposit button on /quote/[ref]. The server decides
 * Stripe Checkout vs manual payment link; this just follows the URL. */
export function QuotePayButton({
  refCode,
  token,
  depositCents,
}: {
  refCode: string;
  token: string;
  depositCents: number;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [manual, setManual] = useState<{ url: string; message: string } | null>(
    null,
  );

  async function acceptAndPay(): Promise<void> {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/quote/${refCode}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        mode?: string;
        url?: string;
        message?: string;
        error?: string;
      } | null;
      if (!res.ok || !data?.url) {
        throw new Error(data?.error ?? "Could not start payment. Try again.");
      }
      if (data.mode === "manual") {
        setManual({ url: data.url, message: data.message ?? "" });
        setBusy(false);
        return;
      }
      window.location.href = data.url;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not start payment.",
      );
      setBusy(false);
    }
  }

  if (manual) {
    return (
      <div className="grid gap-3 rounded-xl border border-amber-800 bg-amber-950/40 p-4 text-sm text-amber-100">
        <p>
          Quote accepted. {manual.message}
        </p>
        {manual.url && (
          <a
            href={manual.url}
            target="_blank"
            rel="noreferrer"
            className="flex w-fit items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 font-bold text-slate-950 transition hover:bg-cyan-400"
          >
            <CreditCard className="h-4 w-4" aria-hidden />
            Pay {formatCents(depositCents)} deposit
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      <button
        onClick={() => void acceptAndPay()}
        disabled={busy}
        className="flex w-fit items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <CreditCard className="h-4 w-4" aria-hidden />
        )}
        Accept quote &amp; pay {formatCents(depositCents)} deposit
      </button>
      {error && <p className="text-sm text-red-300">{error}</p>}
    </div>
  );
}
