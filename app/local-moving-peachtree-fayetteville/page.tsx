import { LocalPageView, localMetadata } from "@/components/local-page";
import { localPage } from "@/lib/local-pages";

const page = localPage("local-moving-peachtree-fayetteville");
export const metadata = localMetadata(page);

export default function Page() {
  return <LocalPageView page={page} />;
}
