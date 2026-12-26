export const SHOPIFY_URL = "https://s7globalmoneygroup.myshopify.com";
export const RIDES_URL = `${SHOPIFY_URL}/pages/s7-go-rides`;

export interface NavLink {
  label: string;
  href: string;
  external?: boolean;
}

/** Primary menu: 5 clear items. Everything else lives in the footer. */
export const NAV_LINKS: NavLink[] = [
  { label: "Junk Removal", href: "/services/junk" },
  { label: "Moving", href: "/services/moving" },
  { label: "Delivery", href: "/services/delivery" },
  { label: "Maps Setup", href: "/services/maps" },
  { label: "Pricing", href: "/pricing" },
];

export const FOOTER_EXTRA_LINKS: NavLink[] = [
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Community", href: "/community" },
];
