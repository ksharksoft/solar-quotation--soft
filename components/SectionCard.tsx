import type { ReactNode } from "react";
export function SectionCard({title,children,actions}:{title:string;children:ReactNode;actions?:ReactNode}) {
 return <section className="panel"><div className="panel-heading"><h2>{title}</h2>{actions}</div>{children}</section>;
}
