import { db } from "@/lib/db";
import { deleteRecipe, saveRecipe } from "@/app/admin/actions/catalog";
import { ActionForm } from "@/components/admin/ActionForm";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ActionButton } from "@/components/admin/ActionButton";
import type { Recipe } from "@prisma/client";

function RecipeFields({ r }: { r?: Recipe }) {
  return (
    <>
      {r && <input type="hidden" name="id" value={r.id} />}
      <div className="form-3">
        <label className="field"><span>Name</span><input className="input input-sm" name="name" defaultValue={r?.name ?? ""} required /></label>
        <label className="field"><span>Slug</span><input className="input input-sm" name="slug" defaultValue={r?.slug ?? ""} placeholder="auto" /></label>
        <label className="field"><span>Minutes</span><input className="input input-sm" name="minutes" type="number" defaultValue={r?.minutes ?? 3} /></label>
        <label className="field"><span>Glass icon</span><select className="select input-sm" name="glass" defaultValue={r?.glass ?? "coupe"}><option value="coupe">Coupe</option><option value="highball">Highball</option><option value="tumbler">Tumbler</option></select></label>
        <label className="field"><span>Circle colour</span><input className="input input-sm" type="color" name="tint" defaultValue={r?.tint ?? "#F3E7C9"} style={{ height: 40, padding: 4 }} /></label>
        <label className="field"><span>Sort</span><input className="input input-sm" name="sort" type="number" defaultValue={r?.sort ?? 0} /></label>
      </div>
      <label className="field"><span>Intro (card text)</span><input className="input input-sm" name="intro" defaultValue={r?.intro ?? ""} /></label>
      <label className="field"><span>Ingredient summary (card footer)</span><input className="input input-sm" name="summary" defaultValue={r?.summary ?? ""} placeholder="Pisco · limoen · suikersiroop" /></label>
      <div className="form-2">
        <label className="field"><span>Ingredients (one per line)</span><textarea className="textarea input-sm" name="ingredients" rows={6} defaultValue={r?.ingredients ?? ""} /></label>
        <label className="field"><span>Steps (one per line)</span><textarea className="textarea input-sm" name="steps" rows={6} defaultValue={r?.steps ?? ""} /></label>
      </div>
      <div className="actions">
        <label className="check-row"><input type="checkbox" name="published" defaultChecked={r?.published ?? true} /><span>Published</span></label>
        <label className="check-row"><input type="checkbox" name="featured" defaultChecked={r?.featured ?? true} /><span>On the home page (first three)</span></label>
        <SubmitButton className="btn btn-dark btn-xs">{r ? "Save recipe" : "Add recipe"}</SubmitButton>
        {r && <ActionButton action={deleteRecipe.bind(null, r.id)} confirmText={`Delete ${r.name}?`} className="link-underline">delete</ActionButton>}
      </div>
    </>
  );
}

export default async function RecipesPage() {
  const recipes = await db.recipe.findMany({ orderBy: { sort: "asc" } });
  return (
    <>
      <div className="admin-head"><h1>Cocktails</h1></div>
      {recipes.map((r) => <ActionForm key={r.id} action={saveRecipe} className="panel form-grid"><h2>{r.name}</h2><RecipeFields r={r} /></ActionForm>)}
      <ActionForm action={saveRecipe} className="panel form-grid" style={{ background: "var(--sand)" }}><h2>Add a recipe</h2><RecipeFields /></ActionForm>
    </>
  );
}
