import { LocalPageView, localMetadata } from "@/components/local-page";
import { localPage } from "@/lib/local-pages";

const page = localPage("estate-cleanout-south-atlanta");
export const metadata = localMetadata(page);

export default function Page() {
  return <LocalPageView page={page} />;
}
