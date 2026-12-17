"use client";

import { Children, isValidElement, useId, useRef, useState, type ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

/**
 * Lista que mostra só os primeiros `initial` itens e um botão para expandir.
 * Os itens ocultos continuam no HTML (renderizados no servidor), só com `hidden`.
 */
export function ExpandableList({
  children,
  initial = 3,
  moreLabel = "ver todos",
  lessLabel = "mostrar menos",
  className = "",
  eventName,
}: {
  children: ReactNode;
  initial?: number;
  moreLabel?: string;
  lessLabel?: string;
  className?: string;
  /** Evento do Google Analytics enviado ao expandir. */
  eventName?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const items = Children.toArray(children);
  const hiddenCount = items.length - initial;

  return (
    <>
      <ul id={listId} ref={listRef} className={className}>
        {items.map((item, i) => (
          <li key={isValidElement(item) && item.key != null ? item.key : i} hidden={!expanded && i >= initial} className="fade-in">
            {item}
          </li>
        ))}
      </ul>

      {hiddenCount > 0 && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => {
            setExpanded((v) => !v);
            // Ao recolher, volta para o topo da lista para o visitante não se perder.
            if (expanded) listRef.current?.scrollIntoView({ block: "nearest" });
            else if (eventName) trackEvent(eventName, { items: hiddenCount });
          }}
          className="label mt-6 hover:text-foreground transition-colors cursor-pointer"
        >
          {expanded ? `[ ${lessLabel} ↑ ]` : `[ ${moreLabel} (+${hiddenCount}) ↓ ]`}
        </button>
      )}
    </>
  );
}
