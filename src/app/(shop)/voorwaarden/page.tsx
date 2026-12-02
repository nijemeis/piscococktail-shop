import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { TextPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "Algemene voorwaarden" };

export default async function Page() {
  const content = await getContent();
  return <TextPage title="Algemene voorwaarden" text={content.pages.terms || "Deze pagina wordt binnenkort aangevuld."} />;
}
