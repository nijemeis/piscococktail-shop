import { db } from "@/lib/db";
import { getContent } from "@/lib/content";
import { saveContentForm } from "@/app/admin/actions/settings";
import { ActionForm } from "@/components/admin/ActionForm";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ImageField, List, Text } from "@/components/admin/ContentFields";

const USP_ICONS = ["andes", "grapes", "llama", "temple", "payment", "cart"];

export default async function ContentPage() {
  const [c, products, recipes] = await Promise.all([
    getContent(),
    db.product.findMany({ where: { published: true }, select: { slug: true, title: true }, orderBy: { title: "asc" } }),
    db.recipe.findMany({ select: { slug: true, name: true }, orderBy: { sort: "asc" } }),
  ]);
  const Save = () => <div><SubmitButton className="btn btn-dark btn-xs">Save section</SubmitButton></div>;
  return (
    <>
      <div className="admin-head"><h1>Site content</h1><span className="help">{"{brands}"} in a stat is replaced by the number of brands.</span></div>

      <ActionForm action={saveContentForm} className="panel form-grid">
        <h2>Home — hero</h2>
        <ImageField name="hero.image" label="Hero photo" value={c.hero.image} help="Replaces the drawn bottles. Landscape or square, at least 1200 px wide. The ‘Uitgelicht’ card stays on top, bottom left." />
        <Text name="hero.imageAlt" label="Photo description (for screen readers and Google)" value={c.hero.imageAlt} />
        <div className="form-2">
          <Text name="hero.eyebrow" label="Eyebrow" value={c.hero.eyebrow} />
          <Text name="hero.title" label="Headline" value={c.hero.title} />
        </div>
        <Text name="hero.lead" label="Intro" value={c.hero.lead} rows={3} />
        <div className="form-2">
          <Text name="hero.primary" label="Primary button" value={c.hero.primary} />
          <Text name="hero.secondary" label="Secondary button" value={c.hero.secondary} />
        </div>
        <div className="form-3">
          {c.hero.stats.map((s, i) => (
            <div key={i} className="form-grid">
              <Text name={`hero.stats.${i}.value`} label={`Stat ${i + 1} value`} value={s.value} />
              <Text name={`hero.stats.${i}.label`} label="label" value={s.label} />
            </div>
          ))}
        </div>
        <div className="form-2">
          <label className="field"><span>Featured product (card in the hero)</span>
            <select className="select input-sm" name="s:hero.featuredSlug" defaultValue={c.hero.featuredSlug}>
              {products.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
            </select>
          </label>
          <Text name="hero.featuredNotes" label="Featured product notes" value={c.hero.featuredNotes} />
        </div>
        <Save />
      </ActionForm>

      <ActionForm action={saveContentForm} className="panel form-grid">
        <h2>Home — four reasons</h2>
        {c.usps.map((u, i) => (
          <div key={i} className="form-3">
            <label className="field"><span>Icon</span><select className="select input-sm" name={`s:usps.${i}.icon`} defaultValue={u.icon}>{USP_ICONS.map((n) => <option key={n}>{n}</option>)}</select></label>
            <Text name={`usps.${i}.title`} label="Title" value={u.title} />
            <Text name={`usps.${i}.text`} label="Text" value={u.text} />
          </div>
        ))}
        <Save />
      </ActionForm>

      <ActionForm action={saveContentForm} className="panel form-grid">
        <h2>Home — section titles</h2>
        <div className="form-2">
          <Text name="brands.eyebrow" label="Brands eyebrow" value={c.brands.eyebrow} />
          <Text name="brands.title" label="Brands title" value={c.brands.title} />
          <Text name="toppers.eyebrow" label="Toppers eyebrow" value={c.toppers.eyebrow} />
          <Text name="toppers.title" label="Toppers title" value={c.toppers.title} />
          <Text name="cocktails.eyebrow" label="Cocktails eyebrow" value={c.cocktails.eyebrow} />
          <Text name="cocktails.title" label="Cocktails title" value={c.cocktails.title} />
        </div>
        <Text name="cocktails.lead" label="Cocktails intro" value={c.cocktails.lead} rows={2} />
        <Save />
      </ActionForm>

      <ActionForm action={saveContentForm} className="panel form-grid">
        <h2>Home — story of pisco</h2>
        <ImageField name="story.image" label="Story photo" value={c.story.image} help="Replaces the drawn vineyard. The caption below is shown on the photo and used as its description." />
        <div className="form-3">
          <Text name="story.eyebrow" label="Eyebrow" value={c.story.eyebrow} />
          <Text name="story.title" label="Title" value={c.story.title} />
          <Text name="story.caption" label="Picture caption" value={c.story.caption} />
        </div>
        <Text name="story.text" label="Text" value={c.story.text} rows={3} />
        <List name="story.grapes" label="Grapes (one per line)" value={c.story.grapes} rows={8} />
        <Save />
      </ActionForm>

      <ActionForm action={saveContentForm} className="panel form-grid">
        <h2>Horeca</h2>
        <div className="form-2">
          <Text name="horeca.eyebrow" label="Eyebrow" value={c.horeca.eyebrow} />
          <Text name="horeca.title" label="Title" value={c.horeca.title} />
        </div>
        <Text name="horeca.text" label="Home banner text" value={c.horeca.text} rows={2} />
        <Text name="horeca.pageIntro" label="Horeca page intro" value={c.horeca.pageIntro} rows={3} />
        <List name="horeca.points" label="Horeca page bullet points (one per line)" value={c.horeca.points} />
        <Save />
      </ActionForm>

      <ActionForm action={saveContentForm} className="panel form-grid">
        <h2>Product page &amp; newsletter</h2>
        <Text name="product.shippingText" label="‘Verzending’ tab" value={c.product.shippingText} rows={3} />
        <Text name="product.servingDefault" label="Default serving tip (pisco)" value={c.product.servingDefault} rows={2} />
        <div className="form-2">
          <Text name="product.recipeTitle" label="Recipe band eyebrow" value={c.product.recipeTitle} />
          <Text name="product.recipeLine" label="Recipe band headline" value={c.product.recipeLine} />
          <Text name="product.recipeText" label="Recipe band text" value={c.product.recipeText} />
          <label className="field"><span>Recipe band links to</span>
            <select className="select input-sm" name="s:product.recipeSlug" defaultValue={c.product.recipeSlug}>{recipes.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}</select>
          </label>
          <Text name="newsletter.title" label="Newsletter title" value={c.newsletter.title} />
          <Text name="newsletter.text" label="Newsletter text" value={c.newsletter.text} />
        </div>
        <Save />
      </ActionForm>
    </>
  );
}
