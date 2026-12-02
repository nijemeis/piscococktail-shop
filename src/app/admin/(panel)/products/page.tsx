import Link from "next/link";
import { db } from "@/lib/db";
import { money } from "@/lib/money";
import { imgSrc } from "@/lib/image-urls";
import { toggleProduct } from "@/app/admin/actions/catalog";

export default async function ProductsPage() {
  const products = await db.product.findMany({ orderBy: [{ brand: { sort: "asc" } }, { sort: "asc" }, { title: "asc" }], include: { brand: true, images: { orderBy: { sort: "asc" }, take: 1 } } });
  return (
    <>
      <div className="admin-head"><h1>Products</h1><Link href="/admin/products/new" className="btn btn-primary">+ New product</Link></div>
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="table">
          <thead><tr><th></th><th>Title</th><th>Brand</th><th className="num">Price</th><th className="num">Stock</th><th>Status</th><th>Topper</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td style={{ width: 54 }}>{p.images[0] ? <img className="thumb" src={imgSrc(p.images[0].key, 400)} alt="" /> : <div className="thumb" />}</td>
                <td><Link href={`/admin/products/${p.id}`}>{p.title}</Link><div className="help">/product/{p.slug}</div></td>
                <td><span className="tag" style={{ background: p.brand.tint }}>{p.brand.name}</span></td>
                <td className="num">{money(p.priceCents)}{p.compareAtCents ? <div className="help"><s>{money(p.compareAtCents)}</s></div> : null}</td>
                <td className="num" style={{ color: p.stock === 0 ? "var(--red)" : undefined }}>{p.stock ?? "—"}</td>
                <td><form action={toggleProduct.bind(null, p.id, "published", !p.published)}><button type="submit" className="tag" style={{ background: p.published ? "var(--lime)" : "#fff", cursor: "pointer" }}>{p.published ? "Published" : "Hidden"}</button></form></td>
                <td><form action={toggleProduct.bind(null, p.id, "featured", !p.featured)}><button type="submit" className="tag" style={{ background: p.featured ? "var(--lime-pale)" : "#fff", cursor: "pointer" }}>{p.featured ? "Topper" : "—"}</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <p className="help">No products yet. Run <code>npm run import:woo</code> to import the WooCommerce catalogue.</p>}
      </div>
    </>
  );
}
