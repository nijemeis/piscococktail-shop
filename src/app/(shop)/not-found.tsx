import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap-narrow empty" style={{ paddingBlock: 96 }}>
      <h1 className="h-page">Deze pagina is leeg… zoals een glas na een Pisco Sour.</h1>
      <p className="lead">We konden niet vinden wat je zocht. Misschien is het product verhuisd.</p>
      <div className="row" style={{ justifyContent: "center" }}><Link href="/shop" className="btn cta">Naar de shop</Link><Link href="/" className="btn btn-outline">Home</Link></div>
    </div>
  );
}
