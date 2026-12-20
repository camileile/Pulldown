import Link from "next/link";

import { Wordmark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/lib/site-config";

export function SiteHeader() {
  return (
    <header className="pd-container pd-header">
      <Link href="/" className="text-ink" aria-label="Pulldown, página inicial">
        <Wordmark className="h-7 w-auto sm:h-8" title="Pulldown" />
      </Link>
      <nav className="pd-nav" aria-label="Navegação principal">
        <Link href="/#como-funciona" className="pd-nav-optional">
          Como funciona
        </Link>
        <Link href="/extensao" className="pd-nav-new">
          Extensão
        </Link>
        {siteConfig.support.enabled && (
          <Link href="/#apoiar" className="pd-nav-support">
            Apoiar
          </Link>
        )}
        <Link href="/privacy" className="pd-nav-optional">
          Privacidade
        </Link>
        <a
          href={siteConfig.repositoryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pd-nav-optional"
        >
          GitHub
        </a>
        <ThemeToggle />
      </nav>
    </header>
  );
}
