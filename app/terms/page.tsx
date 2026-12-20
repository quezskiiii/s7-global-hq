import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service — Junk Removal & Moving | S7 Maps & Moving",
  description:
    "How S7 junk removal, cleanouts, and moving labor work in South Atlanta: request vs confirmed, final all-in quote, $50 deposit after acceptance, scope, materials, and payment.",
};

const link = "text-cyan-300 hover:text-cyan-200";

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="These terms cover junk removal, property cleanouts, and moving labor from S7 Maps & Moving, a service of S7 Global LLC, owner-operated in South Atlanta, Georgia. By submitting a booking request and checking the agreement box, you agree to these terms and the Removal Authorization."
      sections={[
        {
          heading: "1. A request is not a confirmed appointment",
          body: (
            <p>
              Submitting the booking form sends a request. It is not a
              confirmed appointment, and no date or crew is reserved until
              the owner reviews your request (photos, access, items, and
              disposal), sends you a final quote in writing, you accept that
              quote, and your deposit is received. Helper/crew size is
              subject to availability and job approval — S7 is
              owner-operated and may bring a helper as the job requires.
            </p>
          ),
        },
        {
          heading: "2. Final all-in quote before any work",
          body: (
            <>
              <p>
                Website prices are starting points and estimates: junk flat
                quotes from $125 minimum pickup, $249 single room, $349
                partial/half load, $499 three-quarter, and $599–$799 full
                unit/estate; crew labor $50/hr (1 person), $85/hr (2
                people), $125/hr (3 people), with a 2-hour minimum on
                hourly junk labor.
              </p>
              <p>
                Your final quote is all-in and confirmed in writing before
                work starts — for junk removal that includes disposal, so
                there is no surprise disposal charge added afterward.
                Stairs, long carries, heavy items, tight access, and rush
                timing can affect the quote and are priced into it when
                disclosed or visible in your photos. Please describe access
                honestly (floor, elevator, parking, carry distance) so the
                quote holds.
              </p>
            </>
          ),
        },
        {
          heading: "3. Deposit and payment",
          body: (
            <p>
              The $50 deposit is due only after you accept your final quote;
              payment instructions come with the quote. The deposit is
              credited toward your total — it is not an extra fee. The
              balance is due on completion by Cash, Cash App, or Venmo.
              Rescheduling and cancellation are covered in the{" "}
              <Link href="/cancellation" className={link}>
                Cancellation &amp; Rescheduling policy
              </Link>
              , and any job-specific deposit terms are confirmed in writing
              with your quote.
            </p>
          ),
        },
        {
          heading: "4. Scope changes and extra items",
          body: (
            <p>
              The quote covers the items, rooms, and access described in
              your request and photos. Extra items, additional rooms, or
              materially different access found on arrival are repriced
              before they are loaded, and that extra work happens only with
              your authorization. If you decline the added price, we
              complete the originally quoted scope.
            </p>
          ),
        },
        {
          heading: "5. What we can and cannot take",
          body: (
            <>
              <p>
                We haul furniture, appliances, mattresses, household junk,
                and cleanout debris. We do not take hazardous materials:
                asbestos, wet paint, chemicals, fuel, propane, medical or
                biohazard waste, or unknown/unlabeled substances. If any of
                these are present, disclose them in your request — we may
                decline that portion or the whole job.
              </p>
              <p>
                Refrigerators/freezers (refrigerant), tires, electronics,
                and similar items may need a special disposal process and
                can change the quote; they are confirmed in your final
                quote when disclosed.
              </p>
            </>
          ),
        },
        {
          heading: "6. Authority to remove items",
          body: (
            <p>
              You confirm you own the items or have documented authority to
              have them removed — see the{" "}
              <Link href="/waiver" className={link}>
                Removal Authorization (Waiver)
              </Link>
              . For eviction, tenant, estate, or property-manager cleanouts,
              documented authority (for example a court order, lease
              provision, or written owner/manager authorization) must be
              provided before work starts. We may pause or decline a job if
              authority is unclear.
            </p>
          ),
        },
        {
          heading: "7. Service area",
          body: (
            <p>
              Core service area is South Atlanta — College Park, East Point,
              Hapeville, South Fulton, and nearby ZIP codes. Requests
              outside the core area may be accepted with a travel fee, which
              is confirmed in your quote; availability outside the core area
              is not guaranteed.
            </p>
          ),
        },
        {
          heading: "8. Damage or incidents",
          body: (
            <p>
              We work carefully and document job condition with photos. If
              something is damaged or an incident occurs, tell us the same
              day if possible (reply to your quote/confirmation email with
              your booking reference and photos). We will review what
              happened, share our documentation, and work with you in good
              faith on a fair resolution. Nothing in these terms limits
              rights you have under Georgia law.
            </p>
          ),
        },
        {
          heading: "9. Photos",
          body: (
            <p>
              Photos you upload are used to quote and document your job and
              are visible only to the owner — see the{" "}
              <Link href="/privacy" className={link}>
                Privacy Policy
              </Link>
              . Using job photos for marketing (for example before/after
              posts) requires your separate opt-in on the booking form and
              is never a condition of service.
            </p>
          ),
        },
        {
          heading: "10. Contact",
          body: (
            <p>
              Reply to your confirmation or quote email with your booking
              reference (S7-####), or track your request from your account
              on this site. Every request is reviewed by the owner during
              business hours.
            </p>
          ),
        },
      ]}
    />
  );
}
