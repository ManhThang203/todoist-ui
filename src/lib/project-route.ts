import type { Project } from "@/types";

/** Tìm project theo slug hoặc id (URL cũ). */
export function resolveProjectFromRouteParam(projects: Project[], param: string | undefined): Project | undefined {
  if (!param) return undefined;
  const bySlug = projects.find((p) => p.slug === param);
  if (bySlug) return bySlug;
  return projects.find((p) => p.id === param);
}
