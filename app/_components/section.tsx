import type { ReactNode } from "react";

export function Section({
  id,
  label,
  aside,
  children,
}: {
  id: string;
  label: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="border-t border-rule pt-6 mt-20">
      <div className="mb-8 flex items-baseline justify-between">
        <h2 className="label">[ {label} ]</h2>
        {aside && <span className="label">{aside}</span>}
      </div>
      {children}
    </section>
  );
}
