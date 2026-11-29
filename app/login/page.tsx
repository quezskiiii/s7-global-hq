import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "@/components/login-form";
import { googleConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
          <CardDescription>
            Admin access for the S7 Maps &amp; Moving tracker.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm googleReady={googleConfigured()} />
        </CardContent>
      </Card>
    </div>
  );
}
