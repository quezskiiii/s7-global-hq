import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Removal Authorization (Waiver) | S7 Maps & Moving",
  description:
    "The authorization you agree to when booking S7 junk removal or a cleanout: ownership/authority to remove items, prohibited materials, and access.",
};

const link = "text-cyan-300 hover:text-cyan-200";

export default function WaiverPage() {
  return (
    <LegalPage
      title="Removal Authorization (Waiver)"
      intro="When you submit a booking request, you check an agreement box and type your name. That records your agreement to this authorization, with a timestamp and the version of these terms, on your booking. Read it before you book — it is written to be understood, not skimmed."
      sections={[
        {
          heading: "What you are authorizing",
          body: (
            <p>
              You authorize S7 Maps &amp; Moving (S7 Global LLC) and anyone
              working with the owner on your job to enter the pickup location
              you provide, at the agreed date and arrival window, and to
              remove, load, haul away, and dispose of the items described in
              your request and final quote. Items removed under this
              authorization will not be returned, so set aside anything you
              want to keep before we arrive and point it out on site.
            </p>
          ),
        },
        {
          heading: "Ownership and authority",
          body: (
            <>
              <p>
                You confirm that you own the items, or that you have
                documented authority from the owner, landlord, property
                manager, estate, or court to have them removed. For
                eviction, tenant, estate, or property-manager cleanouts,
                that documentation must be provided before work starts.
              </p>
              <p>
                If someone disputes ownership or authority on site, we may
                pause or stop the job until it is resolved. You agree you
                are responsible for claims arising from items you authorized
                us to remove without the right to do so.
              </p>
            </>
          ),
        },
        {
          heading: "Prohibited and hazardous materials",
          body: (
            <p>
              You confirm the load does not include asbestos, wet paint,
              chemicals, fuel, propane, medical or biohazard waste, or
              unknown/unlabeled substances, unless you disclosed them in
              your request and they were addressed in your final quote. If
              undisclosed hazardous material is found, we may decline that
              portion or stop the job, and the quote may be revised before
              any further work.
            </p>
          ),
        },
        {
          heading: "Access and site conditions",
          body: (
            <p>
              You confirm the access you described (stairs, elevator,
              parking, carry distance, gates, pets secured) is accurate, and
              that we have permission to park and load at the location.
              Materially different conditions can change the quote, as
              described in the{" "}
              <Link href="/terms" className={link}>
                Terms of Service
              </Link>
              .
            </p>
          ),
        },
        {
          heading: "Photos and documentation",
          body: (
            <p>
              You agree we may photograph the items and work area to quote
              and document the job (before/during/after). Those photos are
              private job records, visible only to the owner. Marketing use
              of any photo requires your separate opt-in on the booking form
              — see the{" "}
              <Link href="/privacy" className={link}>
                Privacy Policy
              </Link>
              .
            </p>
          ),
        },
        {
          heading: "How agreement is recorded",
          body: (
            <p>
              Version 1 of this authorization is agreed by checkbox plus your
              typed name on the booking form; the agreement, timestamp, and
              terms version are stored on your booking record. For larger
              cleanouts we may ask for a signed copy or authority documents
              before work starts. Nothing here waives rights you have under
              Georgia law, and this page is not legal advice.
            </p>
          ),
        },
      ]}
    />
  );
}
