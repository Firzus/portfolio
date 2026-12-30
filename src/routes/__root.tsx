import styles from "./__root.module.css";
import {
  HeadContent,
  Scripts,
  createRootRoute,
  isNotFound,
  rootRouteId,
  useLocation,
  useRouterState,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { FluidDefs } from "../components/motion/FluidDefs";
import { Loader } from "../components/motion/Loader";
import { usePageTransitions } from "../components/motion/usePageTransitions";
import { ScrollBar } from "../components/motion/ScrollBar";
import { useWheelInertia } from "../components/motion/useWheelInertia";
import { useReveal } from "../components/motion/useReveal";
import { NotFoundPage } from "../components/NotFoundPage";
import { SiteFooter } from "../components/SiteFooter";
import { currentNavItem } from "../components/navigation";
import { SiteHeader } from "../components/SiteHeader";
import { headScript } from "../lib/motion";
import { defaultPage, localizedPages } from "../lib/site";
import { m } from "../paraglide/messages.js";
import { getLocale } from "../paraglide/runtime.js";
import appCss from "../styles/global.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: m.meta_title() },
      { name: "description", content: m.meta_description() },
    ],
    links: [
      // Preloaded so the text is not first drawn in the fallback face.
      {
        rel: "preload",
        href: "/fonts/rubik.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "icon", href: "/favicon.ico" },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
});

function RootDocument({ children }: { children: ReactNode }) {
  const locale = getLocale();
  // The router's location has no locale prefix (see the rewrite in router.tsx).
  const pathname = useLocation({ select: (location) => location.pathname });
  const notFound = useRouterState({
    // Either no route matched the URL, so only the root remains, or a route
    // threw notFound().
    select: (state) =>
      state.matches.at(-1)?.routeId === rootRouteId ||
      state.matches.some((match) => isNotFound(match.error)),
  });
  // A missing page has no version in another language to point to.
  const pages = notFound ? [] : localizedPages(pathname);
  const fallback = defaultPage(pages);
  usePageTransitions();
  useWheelInertia(pathname);
  useReveal();

  return (
    // The head script adds classes and the transition origin to <html> before hydration.
    <html lang={locale} className={styles.document} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        <HeadContent />
        {pages.map((page) => (
          <link key={page.locale} rel="alternate" hrefLang={page.locale} href={page.absoluteHref} />
        ))}
        {fallback && <link rel="alternate" hrefLang="x-default" href={fallback.absoluteHref} />}
      </head>
      <body className={styles.body}>
        <FluidDefs />
        <Loader />
        <ScrollBar />
        <div className={styles.outer}>
          <div className={styles.column}>
            <SiteHeader
              pages={pages}
              currentLocale={locale}
              current={notFound ? undefined : currentNavItem(pathname)}
            />
            <div className={styles.main}>{children}</div>
            <SiteFooter />
          </div>
        </div>
        <Scripts />
      </body>
    </html>
  );
}
