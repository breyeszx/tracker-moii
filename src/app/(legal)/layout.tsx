import Link from "next/link";
import { LegalLinks } from "@/components/legal-links";
import { Pokeball } from "@/components/sprites";
import { SITE_NAME } from "@/lib/site";

export default function LegalLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 max-w-3xl items-center px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <Pokeball size={22} /> {SITE_NAME}
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <article className="space-y-4 text-sm leading-relaxed text-muted [&_a]:text-ink [&_a]:underline [&_h1]:text-3xl [&_h1]:font-semibold [&_h1]:tracking-tight [&_h1]:text-ink [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:space-y-1.5">
          {children}
        </article>
      </main>
      <LegalLinks />
    </>
  );
}
