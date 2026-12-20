import { Camera, ClipboardCheck, FileText, ReceiptText } from "lucide-react";

/** Property-manager page content. Honest-claims rule: no licensed/
 * insured/bonded wording, no invented clients/reviews/discounts. */

export const PM_SERVICES = [
  {
    title: "Unit turnovers",
    body: "Vacant-unit cleanouts between tenants — furniture, mattresses, trash-outs, and left-behind belongings, so your make-ready crew walks into an empty unit.",
  },
  {
    title: "Eviction & tenant cleanouts",
    body: "Full-unit removal after a tenant leaves. Documented authority is required before we touch tenant property — court order, lease provision, or written owner/manager authorization.",
  },
  {
    title: "Furniture & appliance removal",
    body: "Sofas, beds, dressers, washers, dryers, and refrigerators from units, common areas, and curb lines. Refrigerant appliances are confirmed in the quote.",
  },
  {
    title: "Bulk trash & dumpster overflow",
    body: "Mattresses, couches, and bulk items piling up at dumpsters or breezeways — one pickup or on a recurring schedule quoted per property.",
  },
  {
    title: "Estate & pre-listing cleanouts",
    body: "Whole-home cleanouts for estates, foreclosures, and pre-listing prep, quoted flat from photos and a walkthrough description.",
  },
  {
    title: "Garage, storage & common-area clears",
    body: "Abandoned storage units, garages, and maintenance sheds cleared and documented for your records.",
  },
];

export const PM_STEPS = [
  {
    title: "Send photos + ZIP",
    body: "Submit the booking request with up to 10 photos of everything going, the unit ZIP, and access details (floor, elevator, parking, lockbox). Photos go only to the owner — never posted or shared.",
  },
  {
    title: "Flat all-in quote",
    body: "The owner reviews photos, access, and disposal, then sends a final quote in writing with disposal confirmed inside it. No surprise disposal charge added afterward. A request is not a confirmed appointment until you accept the quote.",
  },
  {
    title: "Approve & schedule",
    body: "Accept the quote, pay the $50 deposit (credited toward your total), and we schedule the turn. Priority scheduling for recurring properties, subject to availability.",
  },
  {
    title: "Before/after documentation",
    body: "We photograph the unit before and after, complete the removal, and send a completion confirmation tied to your booking reference — ready to attach to the tenant file or owner report.",
  },
  {
    title: "Invoice & receipt",
    body: "Itemized invoice for the job, balance due on completion. Every job carries its booking reference from request to receipt.",
  },
];

export const PM_TIERS = [
  { label: "Minimum pickup", price: "from $125" },
  { label: "Single room", price: "from $249" },
  { label: "Partial / half load", price: "from $349" },
  { label: "Three-quarter load", price: "from $499" },
  { label: "Full unit / estate", price: "$599–$799" },
];

export const PM_DOCS = [
  {
    icon: Camera,
    title: "Before/after photos",
    body: "Timestamped job photos documenting condition on arrival and the cleared unit on completion. Private to you and S7 — marketing use only with separate written opt-in.",
  },
  {
    icon: ReceiptText,
    title: "Itemized invoice",
    body: "Quote, deposit credit, and balance itemized under one booking reference (S7-####) your accounting can match to the property and unit.",
  },
  {
    icon: ClipboardCheck,
    title: "Completion confirmation",
    body: "Written confirmation when the unit is cleared, so leasing and make-ready can schedule the next step without a site visit.",
  },
  {
    icon: FileText,
    title: "Vendor documents",
    body: "S7 Maps & Moving is a service of S7 Global LLC, owner-operated in South Atlanta. W-9 available on request. Insurance and vendor documents available on request as coverage is finalized — ask before your first job and we will tell you exactly what is in place.",
  },
];

export const PM_FAQS = [
  {
    q: "What authority do you need for tenant property?",
    a: "Documented authority before removal: a court order, lease provision, or written authorization from the owner or property manager confirming the items may be removed. You confirm this in the booking agreement, and we may ask to see the document before scheduling an eviction or tenant cleanout. See the Removal Authorization (Waiver).",
  },
  {
    q: "What can't you take?",
    a: "Hazardous materials: asbestos, wet paint, chemicals, fuel, propane, medical or biohazard waste, and unknown or unlabeled substances. Disclose anything like this in your request — we may decline that portion or the whole job. Refrigerators, tires, and electronics may need a special disposal process and are confirmed in your final quote.",
  },
  {
    q: "How does access work — lockbox, gate, on-site meet?",
    a: "Whatever your property uses. Put lockbox, gate, parking, floor, and elevator details in the booking request; the owner confirms access in writing with your quote. If a staff member needs to be present, we schedule inside that window.",
  },
  {
    q: "How do invoicing and payment terms work?",
    a: "The $50 deposit is due only after you accept your final quote and is credited toward the total. The balance is due on completion by Cash, Cash App, or Venmo, with an itemized invoice and receipt under your booking reference. Extended terms (such as Net terms for established accounts) are only available if the owner approves them in writing before the job — they are not automatic.",
  },
  {
    q: "What areas do you cover?",
    a: "South Atlanta first: College Park, East Point, Hapeville, South Fulton, 30331, Cascade, and SW Atlanta — plus Decatur and East Atlanta for property-manager work. Outside the core area, submit the request anyway; availability and any travel fee are confirmed in your quote before you commit.",
  },
  {
    q: "Can you handle rush turns?",
    a: "Often, subject to availability — S7 is owner-operated, so rush timing is confirmed honestly in your quote rather than promised on this page. Recurring properties get priority scheduling. If we cannot hit your date, we will say so before you accept, not after.",
  },
  {
    q: "Do you offer recurring or volume pricing?",
    a: "Recurring turns and multi-unit work are quoted per property based on unit size, frequency, and access — no invented discount percentages. Start with one cleanout, and if the documentation and timing work for your team, we will price a standing schedule from real job data.",
  },
];

