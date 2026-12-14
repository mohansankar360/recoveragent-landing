import { V2Landing } from "@/components/v2/V2Landing";
import { homeMetadata } from "@/lib/site-metadata";

export const metadata = homeMetadata;

export default function Home() {
  return <V2Landing calm />;
}
