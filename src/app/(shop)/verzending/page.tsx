import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { TextPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "Verzending & retour" };

export default async function Page() {
  const content = await getContent();
  return <TextPage title="Verzending & retour" text={content.pages.shipping || "Deze pagina wordt binnenkort aangevuld."} />;
}
