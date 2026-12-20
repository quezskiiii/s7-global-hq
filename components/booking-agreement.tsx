"use client";

import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const link =
  "text-cyan-300 underline decoration-cyan-700 underline-offset-2 hover:text-cyan-200";

/** Terms/waiver agreement for the booking form: required checkbox,
 * typed-name signature (v1), and a separate marketing-photo opt-in. */
export function BookingAgreement({
  agreed,
  onAgreedChange,
  signerName,
  onSignerNameChange,
  marketingOptIn,
  onMarketingOptInChange,
  error,
}: {
  agreed: boolean;
  onAgreedChange: (value: boolean) => void;
  signerName: string;
  onSignerNameChange: (value: string) => void;
  marketingOptIn: boolean;
  onMarketingOptInChange: (value: boolean) => void;
  error: string;
}) {
  return (
    <fieldset className="grid gap-3 rounded-lg border border-slate-800 bg-slate-900/60 p-4">
      <legend className="px-1 text-sm font-bold">Agreement *</legend>
      <label className="flex items-start gap-2.5 text-sm text-slate-300">
        <input
          type="checkbox"
          required
          checked={agreed}
          onChange={(e) => onAgreedChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
        />
        <span>
          I agree to the{" "}
          <Link href="/terms" target="_blank" className={link}>
            Terms of Service
          </Link>{" "}
          and the{" "}
          <Link href="/waiver" target="_blank" className={link}>
            Removal Authorization (Waiver)
          </Link>
          , including the{" "}
          <Link href="/cancellation" target="_blank" className={link}>
            cancellation policy
          </Link>
          . I confirm I own the items to be removed/moved, or I have
          documented authority from the owner/property manager to have them
          removed, and that no prohibited or hazardous materials are
          included unless I disclosed them above.
        </span>
      </label>
      <div className="grid gap-2 sm:max-w-sm">
        <Label htmlFor="bf-signer">Type your full name to sign *</Label>
        <Input
          id="bf-signer"
          name="signerName"
          required
          autoComplete="name"
          value={signerName}
          onChange={(e) => onSignerNameChange(e.target.value)}
          placeholder="Full legal name"
        />
      </div>
      <label className="flex items-start gap-2.5 text-sm text-slate-400">
        <input
          type="checkbox"
          checked={marketingOptIn}
          onChange={(e) => onMarketingOptInChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
        />
        <span>
          Optional: S7 may use photos of my job (no people, no address) in
          marketing, such as before/after posts. Job photos are private and
          owner-only either way — see the{" "}
          <Link href="/privacy" target="_blank" className={link}>
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {error && <p className="text-sm text-red-300">{error}</p>}
    </fieldset>
  );
}
