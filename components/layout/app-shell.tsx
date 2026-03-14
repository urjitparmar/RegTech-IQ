import type { ReactNode } from "react";
import { PageWrapper } from "@/components/layout/page-wrapper";

export function AppShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <PageWrapper title={title} description={description}>
      {children}
    </PageWrapper>
  );
}
