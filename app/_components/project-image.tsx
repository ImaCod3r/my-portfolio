import Image from "next/image";

/** Imagem de projeto vinda do Supabase Storage (ou placeholder se não houver). */
export function ProjectImage({
  src,
  alt,
  sizes,
  className = "",
  priority,
}: {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  if (!src) {
    return <div aria-hidden className={`absolute inset-0 bg-hover ${className}`} />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      // Só otimiza URLs permitidas em next.config (Storage do Supabase).
      unoptimized={!src.includes(".supabase.co/")}
      className={`object-cover ${className}`}
    />
  );
}
