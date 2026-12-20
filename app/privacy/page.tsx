import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy | S7 Maps & Moving",
  description:
    "What S7 Maps & Moving collects when you request junk removal or moving labor, how your photos stay private and owner-only, and that your data is never sold.",
};

const link = "text-cyan-300 hover:text-cyan-200";

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="What S7 Maps & Moving (S7 Global LLC) collects when you use this site or book a job, how it is used, and what we never do with it."
      sections={[
        {
          heading: "What we collect",
          body: (
            <p>
              Booking requests: your name, phone, email, pickup ZIP and
              address/access details, requested date, items description, and
              any photos you upload. Account holders: name, email, and a
              hashed password. Payment itself is handled by the payment
              provider named in your quote instructions — we do not collect
              or store card numbers on this site.
            </p>
          ),
        },
        {
          heading: "Your photos stay private",
          body: (
            <p>
              Photos you upload are used only to quote and document your job.
              They are stored with your booking, are never posted publicly,
              and can be viewed only through the owner&apos;s authenticated
              dashboard — there are no public photo links. Using a job photo
              for marketing (for example a before/after post) happens only
              if you separately opt in on the booking form, and you can
              withdraw that permission by replying to your confirmation
              email.
            </p>
          ),
        },
        {
          heading: "How we use your information",
          body: (
            <p>
              To review your request, send your quote and booking emails,
              schedule and complete the job, keep job records (including
              your terms/waiver agreement and timestamp), and respond to
              questions, reschedules, or incidents. We do not sell your
              personal information, and we do not use it for unrelated
              marketing lists.
            </p>
          ),
        },
        {
          heading: "Who else sees it",
          body: (
            <p>
              The owner (Marquez) and, where a helper works your job, only
              what they need on site. Service providers that run this site
              and email (hosting, database, and email delivery) process data
              on our behalf. We share information beyond that only if
              required by law or to resolve a dispute about a job.
            </p>
          ),
        },
        {
          heading: "Retention and your choices",
          body: (
            <p>
              Booking records are kept as business records. To ask what we
              hold about you, correct it, or request deletion of a request
              that never became a job, reply to your confirmation or quote
              email with your booking reference. Some records (for example
              completed-job and payment records) may need to be kept for tax
              and legal reasons.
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
              </Link>
              ,{" "}
              <Link href="/cancellation" className={link}>
                Cancellation &amp; Rescheduling
              </Link>
              , and the{" "}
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
