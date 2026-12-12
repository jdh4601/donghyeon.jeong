"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const items = [
  { href: "/", label: "Donghyeon Jeong" },
  { href: "/about", label: "about" },
  { href: "/manifesto", label: "manifesto" },
];

export function Header() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname !== "/") return;
    function followLegacyLink() {
      const hash = window.location.hash;
      if (hash === "#manifesto") window.location.replace("/manifesto");
      if (hash === "#intro" || hash === "#about")
        window.location.replace("/about");
    }
    followLegacyLink();
    window.addEventListener("hashchange", followLegacyLink);
    return () => window.removeEventListener("hashchange", followLegacyLink);
  }, [pathname]);

  if (pathname.startsWith("/thoughts/")) return null;

  return (
    <header className="site-header">
      <nav aria-label="주요 페이지">
        {items.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
