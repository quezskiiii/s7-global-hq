/** Automation drafts/queues. Pure, client-safe. Nothing auto-sends:
 * every template is a draft/button for owner approval (no paid SMS/email). */
import { orderRef, todayEastern } from "./domain";
import { daysSince } from "./dashboard";
import { effectiveBookingStatus } from "./quote";
import { formatCents } from "./utils";
import type { Lead } from "./db/schema";

export const REVIEW_LINK = "https://s7-maps-moving.vercel.app/book?service=junk";
const first = (n: string) => n.trim().split(/\s+/)[0] || "there";

export type TemplateKind = "auto-reply"|"quote"|"day2"|"day5"|"deposit-reminder"|"job-reminder"|"on-my-way"|"review"|"referral"|"repeat"|"missed-call";
export function templateFor(kind: TemplateKind, lead: Lead): string {
  const ref = orderRef(lead.id), name = first(lead.name);
  const quote = lead.quoteAmountCents > 0 ? formatCents(lead.quoteAmountCents) : "your flat quote";
  const dep = lead.depositAmountCents > 0 ? formatCents(lead.depositAmountCents) : "$50";
  const when = [lead.scheduledDate, lead.timeWindow].filter(Boolean).join(" ");
  switch (kind) {
    case "auto-reply": return `Hi ${name}, S7 Global Solutions got your request (${ref}). We are reviewing your photos/details and will send a flat quote soon. Reply here with anything else that needs to go.`;
    case "quote": return `Hi ${name}, your S7 flat quote (${ref}) is ${quote}, disposal included where we haul. Price agreed before we start. Approve and pay the ${dep} deposit to lock your spot — deposit is credited to your total.`;
    case "day2": return `Hi ${name}, quick check-in on your S7 quote (${ref}) — ${quote} flat. Want us to hold a spot this week?`;
    case "day5": return `Hi ${name}, last check-in on ${ref}. Still need it gone? We can re-quote from fresh photos if anything changed.`;
    case "deposit-reminder": return `Hi ${name}, your S7 spot (${ref}) is not locked until the ${dep} deposit is in — it comes off your ${quote} total. Want the payment link resent?`;
    case "job-reminder": return `Hi ${name}, reminder: S7 is scheduled ${when || "soon"} (${ref}). Please have items accessible and pets secured. Reply if anything changed.`;
    case "on-my-way": return `Hi ${name}, S7 is on the way for ${ref}. See you shortly — please have the area accessible.`;
    case "review": return `Hi ${name}, thanks for choosing S7 Global Solutions (${ref}). If we earned it, a quick review helps a local business a lot. Book again or refer a neighbor: ${REVIEW_LINK}`;
    case "referral": return `Hi ${name}, hope the space is still clear. Know a neighbor, landlord, or property manager who needs a cleanout? Send them our way and we will flat-quote from photos: ${REVIEW_LINK}`;
    case "repeat": return `Hi ${name}, checking in from S7 Global Solutions. Anything piling up again? Send photos + ZIP for a flat quote: ${REVIEW_LINK}`;
    case "missed-call": return `Sorry we missed your call — this is S7 Global Solutions. Text photos + ZIP of what needs to go and we will send a flat quote. Booking: ${REVIEW_LINK}`;
  }
}

export interface DueAction { kind: TemplateKind; label: string; due: string; }
function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
/** Due queue for one lead: follow-ups, reminders, review/referral/repeat. */
export function dueActions(lead: Lead, today: string = todayEastern(), now: number = Date.now()): DueAction[] {
  if (lead.archivedAt > 0) return [];
  const out: DueAction[] = [], status = effectiveBookingStatus(lead);
  if (status === "REQUESTED") out.push({ kind: "auto-reply", label: "Send got-it reply", due: today });
  if (lead.quoteSentAt > 0 && !lead.depositPaid) {
    const d = daysSince(lead.quoteSentAt, now);
    if (d >= 1) out.push({ kind: "deposit-reminder", label: "Deposit reminder (24h+)", due: today });
    if (d >= 2 && d < 5) out.push({ kind: "day2", label: "Day 2 follow-up", due: today });
    if (d >= 5) out.push({ kind: "day5", label: "Day 5 follow-up", due: today });
  }
  if (lead.depositPaid && lead.scheduledDate && status !== "COMPLETED") {
    if (addDays(today, 1) === lead.scheduledDate) out.push({ kind: "job-reminder", label: "Job tomorrow reminder", due: today });
    if (lead.scheduledDate === today) out.push({ kind: "on-my-way", label: "On-my-way text", due: today });
  }
  if (status === "COMPLETED") {
    if (lead.reviewAskSentAt === 0) out.push({ kind: "review", label: "Review ask", due: today });
    const done = lead.scheduledDate || today;
    if (today >= addDays(done, 7)) out.push({ kind: "referral", label: "Referral ask (7d)", due: addDays(done, 7) });
    if (today >= addDays(done, 90)) out.push({ kind: "repeat", label: "Repeat check (90d)", due: addDays(done, 90) });
  }
  return out;
}

/** Disposal suggestion by ZIP — confirm fees/hours before relying (manual). */
export function disposalForZip(zip: string): string {
  const south = ["30331","30337","30344","30349","30354","30213","30291","30268","30272","30274","30296"];
  if (south.includes(zip)) return "Welcome All Transfer Station, College Park (confirm commercial fee/hours)";
  if (["30336","30310","30311","30314","30315"].includes(zip)) return "WM Gateway Transfer Station, Atlanta (confirm commercial fee/hours)";
  return "Confirm nearest transfer station + commercial fee before quoting";
}

export function truckHelperChecklist(lead: Lead): string[] {
  return ["Truck reserved (commercial use OK in writing)", "Helper confirmed $20/hr",
    `Disposal: ${lead.disposalSite || disposalForZip(lead.zip)}`, "Dolly, straps, gloves, bags, broom",
    "Before photos on arrival", "After photos before leaving", "Collect balance + send receipt/review ask"];
}

export function invoiceText(lead: Lead): string {
  const total = lead.quoteAmountCents, dep = lead.depositPaid ? lead.depositAmountCents : 0;
  return [`S7 Global Solutions — Invoice ${orderRef(lead.id)}`, `Customer: ${lead.name}`,
    `Service: ${lead.service}${lead.scheduledDate ? ` · ${lead.scheduledDate}` : ""}`,
    `Flat total: ${formatCents(total)}`, `Deposit paid: ${formatCents(dep)}`,
    `Balance due: ${formatCents(Math.max(0, total - dep))}`,
    `Collected: ${formatCents(lead.actualCollectedCents)}`,
    `Thank you. Review/refer: ${REVIEW_LINK}`].join("\n");
}

/** .ics calendar block for a confirmed job (floating local time, 2h). */
export function jobIcs(lead: Lead): string {
  const date = (lead.scheduledDate || todayEastern()).replaceAll("-", "");
  const startHour = lead.timeWindow.startsWith("10") ? "10" : lead.timeWindow.startsWith("12") ? "12"
    : lead.timeWindow.startsWith("2") ? "14" : lead.timeWindow.startsWith("4") ? "16"
    : lead.timeWindow.startsWith("6") ? "18" : "08";
  const endHour = String(Number(startHour) + 2).padStart(2, "0");
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//S7//Orders//EN","BEGIN:VEVENT",
    `UID:${orderRef(lead.id)}@s7-maps-moving.vercel.app`,
    `DTSTART:${date}T${startHour}0000`, `DTEND:${date}T${endHour}0000`,
    `SUMMARY:S7 job ${orderRef(lead.id)} — ${lead.name}`,
    `LOCATION:${[lead.pickupAddress, lead.zip].filter(Boolean).join(" ")}`,
    `DESCRIPTION:${lead.items || lead.message || "See dashboard"}`,
    "END:VEVENT","END:VCALENDAR"].join("\r\n");
}

export const PARTNER_CHECKIN = "Monthly partner check-in: send to property managers, realtors, dumpster partners, cleaners. Template: Quick check-in from S7 Global Solutions — any turns, cleanouts, or loading jobs coming up? Flat photo quotes, disposal included where we haul.";
export const FB_WEEKLY_ROTATION = [
  "Week 1: Junk piling up? Send photos + ZIP, flat quote same day.",
  "Week 2: Property managers — fast turns, photo proof, one cleanout to start.",
  "Week 3: Garage/estate cleanout before/after (real photos only).",
  "Week 4: Dumpster loading labor + move-out leftovers, Metro Atlanta.",
];
export const MISSED_CALL_NOTE = "Manual until a phone system exists: text the missed-call template from the business phone.";
