import { db } from "@/lib/db";
import { deletePost, savePost } from "@/app/admin/actions/catalog";
import { ActionForm } from "@/components/admin/ActionForm";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ActionButton } from "@/components/admin/ActionButton";
import type { Post } from "@prisma/client";

function PostFields({ p }: { p?: Post }) {
  return (
    <>
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="form-3">
        <label className="field"><span>Title</span><input className="input input-sm" name="title" defaultValue={p?.title ?? ""} required /></label>
        <label className="field"><span>Slug</span><input className="input input-sm" name="slug" defaultValue={p?.slug ?? ""} placeholder="auto" /></label>
        <label className="field"><span>Date</span><input className="input input-sm" name="publishedAt" type="date" defaultValue={(p?.publishedAt ?? new Date()).toISOString().slice(0, 10)} /></label>
      </div>
      <label className="field"><span>Excerpt</span><input className="input input-sm" name="excerpt" defaultValue={p?.excerpt ?? ""} /></label>
      <label className="field"><span>Text (blank line = new paragraph)</span><textarea className="textarea input-sm" name="body" rows={8} defaultValue={p?.body ?? ""} /></label>
      <div className="actions">
        <label className="field"><span>Photo</span><input type="file" name="image" accept="image/*" className="input input-sm" style={{ width: "auto" }} /></label>
        <label className="check-row"><input type="checkbox" name="published" defaultChecked={p?.published ?? true} /><span>Published</span></label>
        <SubmitButton className="btn btn-dark btn-xs">{p ? "Save post" : "Add post"}</SubmitButton>
        {p && <ActionButton action={deletePost.bind(null, p.id)} confirmText={`Delete “${p.title}”?`} className="link-underline">delete</ActionButton>}
      </div>
    </>
  );
}

export default async function PostsPage() {
  const posts = await db.post.findMany({ orderBy: { publishedAt: "desc" } });
  return (
    <>
      <div className="admin-head"><h1>News</h1></div>
      <ActionForm action={savePost} className="panel form-grid" encType="multipart/form-data" style={{ background: "var(--sand)" }}><h2>New post</h2><PostFields /></ActionForm>
      {posts.map((p) => <ActionForm key={p.id} action={savePost} className="panel form-grid" encType="multipart/form-data"><h2>{p.title}</h2><PostFields p={p} /></ActionForm>)}
    </>
  );
}
