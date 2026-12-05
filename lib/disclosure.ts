// Google's third-party policy for Business Profile providers: clients must
// be told we are an independent provider (not Google/Apple), that listings
// themselves are free, what our fees cover, and that the client keeps
// ownership. This copy is the single source for the Maps page, the site
// footer, and the intake authorization step — do not paraphrase it inline.

export const THIRD_PARTY_DISCLOSURE =
  "S7 Maps & Moving is a service of S7 Global LLC, an independent provider. We are not Google or Apple, and we are not affiliated with or endorsed by Google or Apple. Our fees pay for our setup and management work only — Google Business Profile and Apple Maps listings themselves are free from Google and Apple. You keep full ownership of your listings at all times, and you can revoke our access whenever you like. We never guarantee search rankings, positions, or verification timelines — those are decided by Google and Apple.";

export const AUTHORIZATION_LABEL =
  "I authorize S7 Maps & Moving (S7 Global LLC) to create, claim, and manage my Google Business Profile and Apple Maps listings on my behalf. I understand I keep ownership of my listings, S7's fees pay for its work only, and the listings themselves are free from Google and Apple.";

export const AUTHORIZATION_LOG_LINE =
  "Authorization confirmed at intake: the customer authorized S7 Maps & Moving (S7 Global LLC), an independent provider not affiliated with Google or Apple, to create, claim, and manage their Google Business Profile and Apple Maps listings, keeping ownership of their listings.";

export function isMapsService(service: string): boolean {
  return service.startsWith("maps");
}
