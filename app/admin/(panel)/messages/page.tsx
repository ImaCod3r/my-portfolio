import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import type { Message } from "@/lib/types";
import { Loading, PageTitle } from "../../_components/ui";
import { MessagesList } from "./messages-list";

export default function MessagesPage() {
  return (
    <>
      <PageTitle title="Mensagens de contato" />
      <Suspense fallback={<Loading />}>
        <MessagesData />
      </Suspense>
    </>
  );
}

async function MessagesData() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return <p className="label text-danger">Erro ao carregar: {error.message}</p>;
  return <MessagesList messages={(data ?? []) as Message[]} />;
}
