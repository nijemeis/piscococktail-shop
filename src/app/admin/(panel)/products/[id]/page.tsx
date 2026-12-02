import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { deleteProduct } from "@/app/admin/actions/catalog";
import { ProductForm } from "@/components/admin/ProductForm";
import { ImagesPanel } from "@/components/admin/ImagesPanel";

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const [product, brands] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { sort: "asc" } } } }),
    db.brand.findMany({ orderBy: { sort: "asc" } }),
  ]);
  if (!product) notFound();
  return (
    <>
      <div className="admin-head">
        <div><div className="crumbs"><Link href="/admin/products">Products</Link><span>/</span><span className="here">{product.title}</span></div><h1 style={{ marginTop: 8 }}>{product.title}</h1></div>
        <div className="actions">
          <a className="btn btn-xs" href={`/product/${product.slug}`} target="_blank" rel="noreferrer">View in shop</a>
          <form action={deleteProduct.bind(null, product.id)}><button type="submit" className="btn btn-xs">Delete</button></form>
        </div>
      </div>
      {saved && <div className="flash flash-ok">Product created — now add photos below.</div>}
      {product.wooId && <p className="help" style={{ marginBottom: 12 }}>Imported from WooCommerce (product #{product.wooId}{product.legacySlug ? `, old URL /product/${product.legacySlug}/ redirects here` : ""}).</p>}
      <ImagesPanel productId={product.id} images={product.images} />
      <div style={{ height: 18 }} />
      <ProductForm product={product} brands={brands} />
    </>
  );
}
