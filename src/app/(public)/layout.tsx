import { PublicFooter, PublicHeader, SkipLink } from "@/components/shell";

export const revalidate = 120;

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkipLink />
      <PublicHeader />
      <main id="contenu">{children}</main>
      <PublicFooter />
    </>
  );
}
