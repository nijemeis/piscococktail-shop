import Link from "next/link";
import { db } from "@/lib/db";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  const brands = await db.brand.findMany({ orderBy: { sort: "asc" } });
  return (
    <>
      <div className="admin-head"><div><div className="crumbs"><Link href="/admin/products">Products</Link><span>/</span><span className="here">New</span></div><h1 style={{ marginTop: 8 }}>New product</h1></div></div>
      <p className="help" style={{ marginBottom: 16 }}>Save the listing first; photos can be added right after.</p>
      <ProductForm product={null} brands={brands} />
    </>
  );
}
