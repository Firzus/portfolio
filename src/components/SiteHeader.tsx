import styles from "./SiteHeader.module.css";
import { Link } from "@tanstack/react-router";
import layout from "../lib/layout.module.css";
import type { LocalizedPage } from "../lib/site";
import { cn } from "../lib/utils";
import type { Locale } from "../paraglide/runtime.js";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MainNav } from "./MainNav";
import { NameMark } from "./motion/NameMark";
import type { NavItem } from "./navigation";

interface SiteHeaderProps {
  /** The current page in every locale; empty when the page has no other version. */
  pages: LocalizedPage[];
  currentLocale: Locale;
  /** The menu section the page belongs to, if any. */
  current?: NavItem;
}

export function SiteHeader({ pages, currentLocale, current }: SiteHeaderProps) {
  return (
    <header
      data-slot="site-header"
      className={cn(
        layout.gutter,
        styles.header,
        // Without scripts the menu stays a list, which needs a second line on a phone.
        styles.fallback,
      )}
    >
      <Link
        to="/"
        // Animates like the plain links, which use cross-document view transitions.
        viewTransition
        data-home
        className={styles.home}
      >
        <NameMark />
        <span data-accessible-name className={layout.visuallyHidden}>
          Lilian PRIEU
        </span>
      </Link>
      <MainNav
        current={current}
        tools={
          pages.some((page) => page.locale !== currentLocale) && (
            <LanguageSwitcher
              pages={pages}
              currentLocale={currentLocale}
              className={styles.mobileLanguage}
            />
          )
        }
      />
      {/* On a phone the folded menu holds the language link, which leaves the bar to the name and
          the menu button. */}
      <LanguageSwitcher pages={pages} currentLocale={currentLocale} className={styles.language} />
    </header>
  );
}
