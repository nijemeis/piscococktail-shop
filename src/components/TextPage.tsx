import { blocks } from "@/lib/text";
import { Eyebrow } from "@/components/Icons";

export function TextPage({ eyebrow, title, text, children }: { eyebrow?: string; title: string; text: string; children?: React.ReactNode }) {
  const bs = blocks(text);
  // A leading heading that repeats the page title is dropped.
  if (bs[0]?.type === "h" && bs[0].text.toLowerCase() === title.toLowerCase()) bs.shift();
  return (
    <div className="wrap-narrow" style={{ paddingBottom: 96 }}>
      <div className="page-head">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="h-page">{title}</h1>
      </div>
      <div className="prose">{bs.map((b, i) => (b.type === "h" ? <h2 key={i}>{b.text}</h2> : <p key={i}>{b.text}</p>))}</div>
      {children}
    </div>
  );
}
