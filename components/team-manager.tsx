"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorState } from "./states";

interface Member {
  email: string;
  createdAt: number;
}

/**
 * Owner-only team invitations. Adding an email gives that person
 * dashboard access (orders, approvals, stages) as soon as they sign in
 * with it. Team members never see settings or this list.
 */
export function TeamManager() {
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load(): Promise<void> {
    const res = await fetch("/api/team");
    if (!res.ok) return;
    const body: unknown = await res.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "members" in body &&
      Array.isArray((body as { members: unknown }).members)
    ) {
      setMembers((body as { members: Member[] }).members);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onAdd(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("Could not add that email.");
      setEmail("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add.");
    } finally {
      setBusy(false);
    }
  }

  async function onRemove(target: string): Promise<void> {
    setError("");
    const res = await fetch("/api/team", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: target }),
    });
    if (!res.ok) {
      setError("Could not remove that member.");
      return;
    }
    await load();
  }

  return (
    <div className="grid gap-4">
      {error && <ErrorState message={error} />}
      <form onSubmit={onAdd} className="flex flex-wrap items-end gap-2">
        <div className="grid min-w-64 flex-1 gap-2">
          <Label htmlFor="tm-email">Teammate&apos;s email</Label>
          <Input
            id="tm-email"
            type="email"
            placeholder="helper@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <Button type="submit" disabled={busy}>
          <UserPlus className="h-4 w-4" aria-hidden />
          {busy ? "Adding…" : "Invite member"}
        </Button>
      </form>
      {members.length === 0 ? (
        <p className="text-sm text-slate-400">
          No team members yet. Add someone&apos;s email and tell them to
          register on this site with that exact email — they&apos;ll land
          straight in the dashboard.
        </p>
      ) : (
        <ul className="grid gap-2">
          {members.map((m) => (
            <li
              key={m.email}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm"
            >
              <span>{m.email}</span>
              <button
                onClick={() => void onRemove(m.email)}
                className="flex items-center gap-1 text-red-300 hover:underline"
                aria-label={`Remove ${m.email}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden /> Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
