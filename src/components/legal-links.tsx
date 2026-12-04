import Link from "next/link";

export function LegalLinks() {
  return (
    <footer className="flex flex-wrap justify-center gap-x-5 gap-y-1 px-6 py-6 text-xs text-muted">
      <Link href="/privacidad" className="hover:text-ink">
        Política de privacidad
      </Link>
      <Link href="/terminos" className="hover:text-ink">
        Condiciones del servicio
      </Link>
    </footer>
  );
}
