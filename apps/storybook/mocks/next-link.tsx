import type { AnchorHTMLAttributes } from "react";

/** Link inerte: mantém a aparência sem sair da story. */
export default function Link(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} onClick={(event) => event.preventDefault()} />;
}
