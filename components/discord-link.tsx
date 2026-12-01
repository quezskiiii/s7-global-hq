import { MessagesSquare } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { DISCORD_INVITES, type DiscordDivision } from "@/lib/discord";
import { cn } from "@/lib/utils";

const DISCORD_LABELS: Record<DiscordDivision, string> = {
  general: "Join our Discord",
  maps: "Join S7 Maps on Discord",
  moving: "Join S7 Moving on Discord",
  delivery: "Join S7 Delivery on Discord",
  junk: "Join Junk Removal on Discord",
};

export function DiscordLink({ division }: { division: DiscordDivision }) {
  return (
    <a
      href={DISCORD_INVITES[division]}
      target="_blank"
      rel="noreferrer"
      className={cn(buttonVariants({ variant: "outline" }), "w-fit")}
    >
      <MessagesSquare className="h-4 w-4" aria-hidden />{" "}
      {DISCORD_LABELS[division]}
    </a>
  );
}
