import { ShieldAlert } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/** Shown when a signed-in account is not the business owner. */
export function RestrictedNotice({ email }: { email: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-amber-300" aria-hidden />
          Owner access only
        </CardTitle>
        <CardDescription>
          This dashboard belongs to the S7 Maps &amp; Moving team.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-slate-300">
          You are signed in as {email}, which is not the owner account for
          this business. If you are a customer, you do not need an account —
          the intake and booking forms work without one. If you are the
          owner, sign in with the owner email.
        </p>
      </CardContent>
    </Card>
  );
}
