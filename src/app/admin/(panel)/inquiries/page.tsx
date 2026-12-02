import { db } from "@/lib/db";
import { toggleInquiry } from "@/app/admin/actions/catalog";

const fmt = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });

export default async function InquiriesPage() {
  const rows = await db.inquiry.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 300 });
  return (
    <>
      <div className="admin-head"><h1>Messages</h1><span className="help">Contact form and horeca price-list requests</span></div>
      {rows.length === 0 && <div className="panel"><p className="help">No messages yet.</p></div>}
      {rows.map((r) => (
        <div key={r.id} id={r.id} className="panel" style={{ opacity: r.handled ? 0.6 : 1 }}>
          <div className="actions" style={{ justifyContent: "space-between" }}>
            <div>
              <span className="tag" style={{ background: r.kind === "horeca" ? "var(--lime-pale)" : "#fff" }}>{r.kind === "horeca" ? "Price list" : "Contact"}</span>{" "}
              <strong>{r.name}</strong>{r.company ? ` · ${r.company}` : ""} <span className="help">· {fmt.format(r.createdAt)}</span>
            </div>
            <form action={toggleInquiry.bind(null, r.id, !r.handled)}><button type="submit" className="btn btn-xs">{r.handled ? "Mark open" : "Mark handled"}</button></form>
          </div>
          <p style={{ marginTop: 8, fontSize: 14 }}><a href={`mailto:${r.email}`}>{r.email}</a>{r.phone ? <> · <a href={`tel:${r.phone}`}>{r.phone}</a></> : null}</p>
          {r.message && <p style={{ marginTop: 8, whiteSpace: "pre-line", fontSize: 15 }}>{r.message}</p>}
        </div>
      ))}
    </>
  );
}
