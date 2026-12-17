import Link from "next/link";
import { Analytics } from "./_components/analytics";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-160 flex-1 flex-col justify-center px-6 py-24">
      <p className="label">[ 404 ]</p>
      <h1 className="mt-2 text-3xl font-medium tracking-tight">Página não encontrada</h1>
      <p className="mt-3 text-muted">O endereço que você procura não existe ou foi removido.</p>
      <Link href="/" className="btn mt-8 self-start">
        ← Voltar para o início
      </Link>
      <Analytics />
    </main>
  );
}
