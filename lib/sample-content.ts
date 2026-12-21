export const SAMPLE_PREFIX = "Sample —";

type SampleClient = {
  from: (table: string) => {
    select: (columns: string) => PromiseLike<{ data: Array<Record<string, unknown>> | null }>;
  };
};

export function isSampleLabel(value: unknown) {
  return String(value || "").startsWith(SAMPLE_PREFIX);
}

export async function getSampleContent(supabase: SampleClient) {
  const [{ data: properties }, { data: projects }, { data: blogs }] = await Promise.all([
    supabase.from("properties").select("id, title"),
    supabase.from("projects").select("id, name"),
    supabase.from("blogs").select("id, title"),
  ]);

  const sampleProperties = (properties || []).filter((item) => isSampleLabel(item.title)) as Array<{
    id: string;
    title: string;
  }>;
  const sampleProjects = (projects || []).filter((item) => isSampleLabel(item.name)) as Array<{
    id: string;
    name: string;
  }>;
  const sampleBlogs = (blogs || []).filter((item) => isSampleLabel(item.title)) as Array<{
    id: string;
    title: string;
  }>;

  return {
    properties: sampleProperties,
    projects: sampleProjects,
    blogs: sampleBlogs,
    total: sampleProperties.length + sampleProjects.length + sampleBlogs.length,
  };
}
