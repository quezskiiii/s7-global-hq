"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorState } from "./states";

export function LoginForm({ googleReady }: { googleReady: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string>("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email") ?? ""),
          password: String(data.get("password") ?? ""),
        }),
      });
      if (!res.ok) {
        const body: unknown = await res.json();
        const msg =
          typeof body === "object" && body !== null && "error" in body
            ? String((body as { error: unknown }).error)
            : "Sign-in failed.";
        throw new Error(msg);
      }
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={onSubmit} className="grid gap-4">
        {error && <ErrorState message={error} />}
        <div className="grid gap-2">
          <Label htmlFor="li-email">Email</Label>
          <Input id="li-email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="li-password">Password</Label>
          <Input
            id="li-password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
        </div>
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <Button variant="outline" disabled title="Google OAuth is not wired up yet">
        {googleReady
          ? "Google sign-in — finishing setup"
          : "Google sign-in — not configured"}
      </Button>
      <p className="text-center text-sm text-slate-400">
        No account?{" "}
        <Link href="/register" className="font-semibold text-cyan-300 underline">
          Create one
        </Link>
      </p>
    </div>
  );
}
