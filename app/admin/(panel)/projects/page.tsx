import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import type { Project } from "@/lib/types";
import { Loading } from "../../_components/ui";
import { ProjectsManager } from "./projects-manager";

export default function ProjectsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ProjectsData />
    </Suspense>
  );
}

async function ProjectsData() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("id", { ascending: false });

  return <ProjectsManager projects={(data ?? []) as Project[]} loadError={error?.message} />;
}
