import { getContent } from "@/lib/content";
import { stripeEnabled } from "@/lib/stripe";
import { saveContentForm } from "@/app/admin/actions/settings";
import { ActionForm } from "@/components/admin/ActionForm";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Bool, List, Num, Text } from "@/components/admin/ContentFields";

export default async function PagesPage() {
  const c = await getContent();
  const env = (k: string) => (process.env[k] ? "set" : "not set");
  const Save = () => <div><SubmitButton className="btn btn-dark btn-xs">Save</SubmitButton></div>;
  return (
    <>
      <div className="admin-head"><h1>Pages &amp; company</h1></div>

      <ActionForm action={saveContentForm} className="panel form-grid">
        <h2>Company details</h2>
        <div className="form-3">
          <Text name="company.name" label="Shop name" value={c.company.name} />
          <Text name="company.legalName" label="Legal name" value={c.company.legalName} />
          <Text name="company.street" label="Street" value={c.company.street} />
          <Text name="company.postcode" label="Postcode" value={c.company.postcode} />
          <Text name="company.city" label="City" value={c.company.city} />
          <Text name="company.phone" label="Phone (shown)" value={c.company.phone} />
          <Text name="company.phoneHref" label="Phone (dialled, +31…)" value={c.company.phoneHref} />
          <Text name="company.email" label="Email" value={c.company.email} />
          <Text name="company.kvk" label="KvK" value={c.company.kvk} />
          <Text name="company.vat" label="BTW number" value={c.company.vat} />
          <Text name="company.instagram" label="Instagram URL" value={c.company.instagram} />
          <Text name="company.facebook" label="Facebook URL" value={c.company.facebook} />
          <Text name="company.linkedin" label="LinkedIn URL" value={c.company.linkedin} />
        </div>
        <List name="topbar" label="Top bar items (one per line)" value={c.topbar} rows={2} />
        <Text name="footer.tagline" label="Footer tagline" value={c.footer.tagline} />
        <Save />
      </ActionForm>

      <ActionForm action={saveContentForm} className="panel form-grid">
        <h2>Checkout</h2>
        <div className="form-3">
          <Num name="business.vatRate" label="VAT rate (%)" value={c.business.vatRate} />
          <Num name="business.maxPerLine" label="Max bottles per product per order" value={c.business.maxPerLine} />
          <Text name="business.collectNote" label="Collect option text" value={c.business.collectNote} />
        </div>
        <Bool name="business.collectEnabled" label="Offer ‘collect in Leusden’ at checkout" checked={c.business.collectEnabled} />
        <Save />
      </ActionForm>

      <ActionForm action={saveContentForm} className="panel form-grid">
        <h2>Page texts</h2>
        <p className="help">Plain text. A blank line starts a new paragraph; a short line on its own becomes a heading.</p>
        <Text name="pages.shipping" label="Verzending & retour" value={c.pages.shipping} rows={10} />
        <Text name="pages.terms" label="Algemene voorwaarden" value={c.pages.terms} rows={14} />
        <Text name="pages.privacy" label="Privacy" value={c.pages.privacy} rows={8} />
        <Text name="pages.aboutPisco" label="Over pisco" value={c.pages.aboutPisco} rows={12} />
        <Save />
      </ActionForm>

      <div className="panel">
        <h2>Environment</h2>
        <table className="table"><tbody>
          <tr><td>Payments</td><td>{stripeEnabled() ? "Stripe" : "Test mode (no STRIPE_SECRET_KEY)"} · webhook secret {env("STRIPE_WEBHOOK_SECRET")}</td></tr>
          <tr><td>Email</td><td>{process.env.SMTP_HOST ? `SMTP (${process.env.SMTP_HOST})` : process.env.RESEND_API_KEY ? "Resend" : "console only"} · shop notifications to {process.env.SHOP_NOTIFY_EMAIL || "nobody (SHOP_NOTIFY_EMAIL not set)"}</td></tr>
          <tr><td>Site URL</td><td>{process.env.NEXT_PUBLIC_SITE_URL || "not set"}</td></tr>
        </tbody></table>
      </div>
    </>
  );
}
