import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { getCvUrl } from "@/lib/data";
import { Loading, PageTitle } from "../../_components/ui";
import { CvManager } from "./cv-manager";

export default function SettingsPage() {
  return (
    <>
      <PageTitle title="Configurações" />
      <Suspense fallback={<Loading />}>
        <CvData />
      </Suspense>
    </>
  );
}

async function CvData() {
  await requireUser();
  const cvUrl = await getCvUrl();
  return <CvManager cvUrl={cvUrl} />;
}
