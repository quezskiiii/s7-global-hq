export const SHOPIFY_URL = "https://s7globalmoneygroup.myshopify.com";
export const RIDES_URL = `${SHOPIFY_URL}/pages/s7-go-rides`;

export interface NavLink {
  label: string;
  href: string;
  external?: boolean;
}

/** One menu map for header, mobile menu, and footer. */
export const NAV_LINKS: NavLink[] = [
  { label: "Junk Removal", href: "/services/junk" },
  { label: "Property Managers", href: "/property-managers" },
  { label: "Moving", href: "/services/moving" },
  { label: "Pricing", href: "/pricing" },
  { label: "Shop / Money Group", href: SHOPIFY_URL, external: true },
];

export const MOBILE_EXTRA_LINKS: NavLink[] = [
  { label: "Delivery", href: "/services/delivery" },
  { label: "Maps Setup", href: "/services/maps" },
  { label: "S7 Go Rides", href: RIDES_URL, external: true },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Community", href: "/community" },
];
