import HomeClient from "@/components/HomeClient";
import { getProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function Page() {
  const projects = await getProjects();
  return <HomeClient projects={projects} />;
}
