import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { createHash } from "node:crypto";
import { projects } from "./content/projects";
import { localizedPages, siteOrigin } from "./lib/site";
import { paraglideMiddleware } from "./paraglide/server.js";

// Only these public documents depend solely on their localized path.
const documents = new Set(
  ["/", "/agents", ...projects.map(({ slug }) => `/projets/${slug}`)]
    .flatMap(localizedPages)
    .map(({ href }) => href),
);
const pages = new Map<string, { body: ArrayBuffer; headers: Headers; expires: number }>();

function render(request: Request) {
  // The router removes the locale itself. Passing the de-localized request would loop.
  return paraglideMiddleware(request, () => handler.fetch(request));
}

async function publicPage(path: string, request: Request) {
  let page = pages.get(path);
  if (!page || page.expires <= Date.now()) {
    // Never seed a shared document from visitor headers or a forwarded host.
    const response = await render(
      new Request(new URL(path, siteOrigin), {
        headers: { accept: "text/html" },
      }),
    );
    const headers = new Headers(response.headers);
    if (
      response.status !== 200 ||
      !headers.get("content-type")?.startsWith("text/html") ||
      headers.has("set-cookie") ||
      headers.has("vary") ||
      headers.has("cache-control")
    )
      return response;

    const body = await response.arrayBuffer();
    const digest = createHash("sha256").update(new Uint8Array(body)).digest("base64url");
    headers.set("etag", `W/"${digest}"`);
    headers.set("cache-control", "public, max-age=0, must-revalidate");
    // Refresh the home page periodically so the GitHub calendar can update.
    page = { body, headers, expires: Date.now() + 10 * 60_000 };
    pages.set(path, page);
  }
  const { headers, body } = page;
  if (request.headers.get("if-none-match") === headers.get("etag")) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(body, { headers });
}

// Addresses that move permanently. A French segment under `/en/` falls through Paraglide's
// catch-all pattern and would serve the English page under a second address; the agents page
// moved from /agents-ia and /en/ai-agents, which links already shared still point to.
const moved: [from: string, to: string][] = [
  ["/en/projets/", "/en/projects/"],
  ["/en/agents-ia", "/en/agents"],
  ["/en/ai-agents", "/en/agents"],
  ["/agents-ia", "/agents"],
];

function newAddress(pathname: string): string | undefined {
  for (const [from, to] of moved) {
    const isPrefix = from.endsWith("/");
    if (isPrefix ? pathname.startsWith(from) : pathname === from) {
      return to + pathname.slice(from.length);
    }
  }
  return undefined;
}

export default createServerEntry({
  fetch(request) {
    const url = new URL(request.url);
    const target = newAddress(url.pathname);
    if (target) {
      return new Response(null, {
        status: 301,
        headers: { location: `${target}${url.search}` },
      });
    }
    const accept = request.headers.get("accept") ?? "*/*";
    if (
      import.meta.env.PROD &&
      request.method === "GET" &&
      !url.search &&
      documents.has(url.pathname) &&
      !request.headers.has("authorization") &&
      !request.headers.has("cookie") &&
      (accept === "*/*" || accept.includes("text/html"))
    )
      return publicPage(url.pathname, request);
    return render(request);
  },
});
