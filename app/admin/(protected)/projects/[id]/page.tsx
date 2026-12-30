import Link from "next/link";
import { notFound } from "next/navigation";
import { addProjectImage, deleteProject, deleteProjectImage, duplicateProject, moveProjectImage } from "@/app/actions/admin";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminSuspense from "@/components/admin/AdminSuspense";
import AdminSubmitButton from "@/components/admin/AdminSubmitButton";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import ProjectForm, { ProjectGalleryManager } from "@/components/admin/ProjectForm";
import StatusPill from "@/components/admin/StatusPill";
import { requireAdmin } from "@/lib/auth";
import type { ProjectRecord } from "@/lib/types";

export default function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AdminSuspense>
      <EditProjectContent params={params} />
    </AdminSuspense>
  );
}

async function EditProjectContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: project }, { data: markets }, { data: locations }] = await Promise.all([
    supabase.from("projects").select("*, project_images ( id, url, sort_order )").eq("id", id).maybeSingle(),
    supabase.from("markets").select("*").order("sort_order"),
    supabase.from("locations").select("*").order("sort_order"),
  ]);
  if (!project) notFound();
  const images = [...(project.project_images || [])].sort(
    (a: { sort_order?: number }, b: { sort_order?: number }) => (a.sort_order || 0) - (b.sort_order || 0),
  );

  return (
    <div>
      <AdminPageHeader
        title="Edit project"
        description="Update the project details, photos and whether the project page is visible on the website."
        extra={
          <>
            <StatusPill value={project.publish_status} />
            {project.publish_status === "published" ? (
              <Link href={`/projects/${project.slug}`} className="btn btn-outline">View on website</Link>
            ) : null}
            <form action={duplicateProject}>
              <input type="hidden" name="id" value={project.id} />
              <AdminSubmitButton className="btn btn-outline">Duplicate</AdminSubmitButton>
            </form>
          </>
        }
      />
      <div className="card mt-6 p-5">
        <ProjectForm project={project as ProjectRecord} markets={markets || []} locations={locations || []} />
        <ProjectGalleryManager projectId={project.id} />
        <form action={addProjectImage} className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
          <input type="hidden" name="project_id" value={project.id} />
          <input className="field" name="url" placeholder="Or paste an image URL" required />
          <AdminSubmitButton className="btn btn-outline">Add image URL</AdminSubmitButton>
        </form>
        <ul className="mt-4 space-y-3">
          {images.map((image: { id: string; url: string }) => (
            <li key={image.id} className="flex flex-wrap items-center gap-3 border border-line p-3 text-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" className="h-16 w-24 object-cover" />
              <span className="min-w-0 flex-1 break-all">{image.url}</span>
              <form action={moveProjectImage}>
                <input type="hidden" name="id" value={image.id} />
                <input type="hidden" name="project_id" value={project.id} />
                <input type="hidden" name="direction" value="up" />
                <AdminSubmitButton className="btn btn-outline min-h-9 px-3 py-1 text-xs">Up</AdminSubmitButton>
              </form>
              <form action={moveProjectImage}>
                <input type="hidden" name="id" value={image.id} />
                <input type="hidden" name="project_id" value={project.id} />
                <input type="hidden" name="direction" value="down" />
                <AdminSubmitButton className="btn btn-outline min-h-9 px-3 py-1 text-xs">Down</AdminSubmitButton>
              </form>
              <form action={deleteProjectImage}>
                <input type="hidden" name="id" value={image.id} />
                <input type="hidden" name="project_id" value={project.id} />
                <ConfirmSubmit className="btn btn-outline" message="Delete this photograph?">Delete</ConfirmSubmit>
              </form>
            </li>
          ))}
        </ul>
        <form action={deleteProject} className="mt-6">
          <input type="hidden" name="id" value={project.id} />
          <ConfirmSubmit className="btn btn-dark" message="Delete this project permanently?">
            Delete project
          </ConfirmSubmit>
        </form>
      </div>
    </div>
  );
}
