import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CommunityBoard } from "@/components/community-board";
import { auth } from "@/lib/auth";
import { hasDashboardAccess } from "@/lib/access";
import { listTeamEmails } from "@/lib/team";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * Community chat: a members-only board for customers and neighbors —
 * questions, move talk, and Maps wins. Posting and reading both need an
 * account; the owner/team can moderate any message.
 */
export default async function CommunityPage() {
  const user = await auth.getSession();
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
          <MessagesSquare className="h-6 w-6" aria-hidden />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Community chat
          </h1>
          <p className="text-sm text-slate-400">
            Neighbors, customers, and the S7 crew — ask, share, and talk
            shop.
          </p>
        </div>
      </div>

      {user === null ? (
        <Card>
          <CardContent className="grid gap-3 p-6 text-center">
            <p className="font-semibold">Members only — free to join</p>
            <p className="text-sm text-slate-400">
              The chat is for account holders, which keeps it neighborly
              and spam-free. Sign in, or create a free account in under a
              minute.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/login" className={cn(buttonVariants({}))}>
                Sign in
              </Link>
              <Link
                href="/register"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                Create account
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <CommunityBoard
          canModerate={hasDashboardAccess(user, await listTeamEmails())}
        />
      )}
    </main>
  );
}
