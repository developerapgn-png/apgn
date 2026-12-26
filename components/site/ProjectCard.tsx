import Image from "next/image";
import Link from "next/link";
import { optimizedImageUrl } from "@/lib/image-url";
import { projectCoverUrl } from "@/lib/media";
import type { ProjectRecord } from "@/lib/types";

export default function ProjectCard({ project }: { project: ProjectRecord }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card text-foreground"
    >
      <span className="image-reveal relative block aspect-[4/3] bg-soft">
        <Image
          src={optimizedImageUrl(projectCoverUrl(project), 1200)}
          alt={project.name}
          fill
          className="image-zoom object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
        />
      </span>
      <span className="flex flex-1 flex-col p-5">
        {project.markets?.name ? <span className="text-sm text-gold-deep">{project.markets.name}</span> : null}
        <span className="mt-2 line-clamp-2 text-xl font-medium leading-7">{project.name}</span>
        <span className="mt-2 text-sm text-muted">{project.locations?.name || "Location on request"}</span>
      </span>
    </Link>
  );
}
