import { db } from "@/lib/db";

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Amsterdam" });

export default async function SubscribersPage() {
  const subs = await db.subscriber.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <div className="admin-head"><h1>Newsletter</h1><span className="help">{subs.length} subscriber{subs.length === 1 ? "" : "s"}</span></div>
      <div className="panel">
        <p className="help" style={{ marginBottom: 12 }}>Copy the list into your mail tool. One mail a month is what the site promises.</p>
        <textarea className="textarea" readOnly rows={6} value={subs.map((s) => s.email).join("\n")} style={{ fontFamily: "monospace", fontSize: 13 }} />
        <table className="table" style={{ marginTop: 14 }}>
          <thead><tr><th>Email</th><th>Joined</th></tr></thead>
          <tbody>{subs.map((s) => <tr key={s.id}><td>{s.email}</td><td>{fmt.format(s.createdAt)}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
