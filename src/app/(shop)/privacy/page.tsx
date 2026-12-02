import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { TextPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "Privacy" };

export default async function Page() {
  const content = await getContent();
  return <TextPage title="Privacy" text={content.pages.privacy || "Deze pagina wordt binnenkort aangevuld."} />;
}
