import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import type { LinkRecord } from "@/lib/types";
import { Loading } from "../../_components/ui";
import { LinksManager } from "./links-manager";

export default function LinksPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LinksData />
    </Suspense>
  );
}

async function LinksData() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("links")
    .select("id, url, created_at")
    .order("created_at", { ascending: false })
    .limit(10);

  return <LinksManager links={(data ?? []) as LinkRecord[]} loadError={error?.message} />;
}
