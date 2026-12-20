import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Cancellation & Rescheduling | S7 Maps & Moving",
  description:
    "Reschedule 24+ hours ahead, how the $50 S7 deposit works if you cancel, and what happens if S7 has to cancel an accepted junk removal or moving job.",
};

const link = "text-cyan-300 hover:text-cyan-200";

export default function CancellationPage() {
  return (
    <LegalPage
      title="Cancellation & Rescheduling"
      intro="Plain-English rules for changing or cancelling an S7 junk removal, cleanout, or moving-labor job. These work together with the Terms of Service; any job-specific deposit terms are confirmed in writing with your quote."
      sections={[
        {
          heading: "Before you accept a quote",
          body: (
            <p>
              A booking request is not a confirmed appointment and no deposit
              is due. You can withdraw a request at any time before accepting
              a quote — just reply to your confirmation email with your
              booking reference. There is no charge.
            </p>
          ),
        },
        {
          heading: "Rescheduling",
          body: (
            <p>
              Reschedule 24 or more hours before your arrival window at no
              charge and your deposit carries to the new date. Reply to your
              quote or confirmation email with your booking reference and
              the new date you want. Reschedules inside 24 hours are handled
              case by case — tell us as early as you can.
            </p>
          ),
        },
        {
          heading: "If you cancel an accepted job",
          body: (
            <>
              <p>
                The $50 deposit is credited toward your total; it is not
                automatically nonrefundable. If you cancel an accepted job,
                what happens to the deposit depends on timing and on costs
                already committed for your job (for example a rental truck
                or disposal arrangements made specifically for it). Those
                terms are disclosed in writing with your quote before you
                pay the deposit, so you know them before any money moves.
              </p>
              <p>
                Where a refund is due, it is returned to the original payment
                method. To cancel, reply to your quote or confirmation email
                with your booking reference as early as possible.
              </p>
            </>
          ),
        },
        {
          heading: "If S7 cancels or cannot perform",
          body: (
            <p>
              If S7 Maps &amp; Moving cancels an accepted job, or cannot
              perform it as quoted (for example equipment, disposal-site, or
              safety issues), you choose: a full refund of your deposit, or
              an alternative date. We will contact you as soon as we know.
            </p>
          ),
        },
        {
          heading: "No-show / no access",
          body: (
            <p>
              If we arrive in the agreed window and cannot access the items
              (locked gate, no one to let us in, items not as described in a
              way that prevents the job), we will try to reach you. The job
              may need to be rescheduled, and any resulting charge follows
              the deposit terms disclosed with your quote.
            </p>
          ),
        },
        {
          heading: "Weather and safety",
          body: (
            <p>
              Severe weather or unsafe conditions can require rescheduling.
              In that case your deposit carries to the new date, or is
              refunded if we cannot find a date that works — same as an
              S7-side cancellation.
            </p>
          ),
        },
        {
          heading: "Related pages",
          body: (
            <p>
              See also the{" "}
              <Link href="/terms" className={link}>
                Terms of Service
              </Link>{" "}
              and the{" "}
              <Link href="/waiver" className={link}>
                Removal Authorization (Waiver)
              </Link>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
