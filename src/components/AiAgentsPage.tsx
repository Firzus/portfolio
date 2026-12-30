import styles from "./AiAgentsPage.module.css";
import { ArrowUp, ArrowUpRight } from "./ui/icons";
import type * as React from "react";
import { useEffect, useState } from "react";
import {
  agentSkillsPullHref,
  agentSkillsRepository,
  noteSections,
  portfolioPullHref,
  requestPath,
  type Block,
  type MethodChange,
  type NotePicture,
  type NoteSection,
  type PortfolioPull,
  type SourcedFigure,
  type ToolLink,
} from "../content/ai-agents";
import layout from "../lib/layout.module.css";
import { cn } from "../lib/utils";
import { m } from "../paraglide/messages.js";
import { ShaderLayer } from "./motion/shaders/ShaderLayer";
import type { Scene } from "./motion/shaders/scenes";
import { Band } from "./ui/band";
import { Chip } from "./ui/chip";
import { LinkButton } from "./ui/link-button";
import { PullQuote } from "./ui/pull-quote";
import { RowLink } from "./ui/row-link";
import { Stat } from "./ui/stat";
import { TextLink } from "./ui/text-link";
import { Thumbnail } from "./ui/thumbnail";

/** The research note on how Lilian works with coding agents, one band per section. */
export function AiAgentsPage() {
  return (
    <main>
      <NoteHero />
      <article>
        {noteSections.map((section) => (
          <NoteSectionBand key={section.id} section={section} />
        ))}
      </article>
      <TocReturn />
    </main>
  );
}

function NoteHero() {
  return (
    <section className={layout.hero}>
      <div className={cn(layout.gutter, styles.intro)}>
        <h1 className={layout.pageTitle}>{m.agents_title()}</h1>
        <p className={layout.pageMeta}>{m.agents_kind()}</p>
        <p className={styles.lead}>{m.agents_lede()}</p>
        <p className={styles.summary}>{m.agents_short_read()}</p>
        <div className={styles.action}>
          <LinkButton href={agentSkillsRepository}>
            {m.agents_repository_link()}
            <ArrowUpRight aria-hidden="true" className={styles.icon} />
          </LinkButton>
        </div>
      </div>
      <TableOfContents />
    </section>
  );
}

function TableOfContents() {
  return (
    <nav aria-labelledby="toc-heading" className={cn(layout.gutter, styles.index)}>
      <h2 data-reveal id="toc-heading" className={layout.subheading}>
        {m.agents_toc_label()}
      </h2>
      <ol className={styles.entries}>
        {noteSections.map((section) => (
          <li key={section.id} className={styles.entry}>
            <a href={`#${section.id}`} className={styles.indexLink}>
              <span className={styles.label}>{section.heading()}</span>
              {section.essential && <Chip>{m.agents_essential()}</Chip>}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * A way back to the contents, once they have scrolled out of view: the note is long and its
 * contents sit at the top only. Hidden and out of the tab order while the contents are on screen.
 */
function TocReturn() {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const toc = document.getElementById("toc-heading")?.closest("nav");
    if (!toc) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setAway(!entry.isIntersecting && entry.boundingClientRect.bottom < 0);
    });
    observer.observe(toc);
    return () => observer.disconnect();
  }, []);
  return (
    <a
      href="#toc-heading"
      data-toc-return
      data-state={away ? "shown" : "hidden"}
      inert={!away}
      className={styles.backTop}
    >
      <ArrowUp aria-hidden="true" className={styles.icon} />
      {m.agents_toc_return()}
    </a>
  );
}

function NoteSectionBand({ section }: { section: NoteSection }) {
  const headingId = `${section.id}-heading`;
  return (
    <Band id={section.id} aria-labelledby={headingId}>
      <div className={layout.sectionGrid}>
        <div className={styles.headingColumn}>
          <h2 data-reveal id={headingId} className={layout.sectionHeading}>
            {section.heading()}
          </h2>
          {section.essential && <Chip className={styles.aside}>{m.agents_essential()}</Chip>}
        </div>
        <div className={styles.content}>
          {section.blocks.map((block, index) => (
            <NoteBlock key={index} block={block} />
          ))}
        </div>
      </div>
    </Band>
  );
}

function NoteBlock({ block }: { block: Block }) {
  switch (block.kind) {
    case "text":
      return <p className={styles.paragraph}>{withCode(block.text())}</p>;
    case "quote":
      return (
        <PullQuote
          cite={block.source.href}
          source={block.source.name}
          note={m.agents_quote_note()}
          className={styles.quote}
        >
          {block.text()}
        </PullQuote>
      );
    case "figures":
      return <Figures items={block.items} />;
    case "tools":
      return <Tools items={block.items} />;
    case "request-path":
      return <RequestPath />;
    case "picture":
      return <NoteFigure picture={block.picture} />;
    case "portfolio-pulls":
      return <PortfolioPulls items={block.items} />;
    case "method-changes":
      return <MethodChanges items={block.items} />;
  }
}

/** Sets the identifiers a text marks with backticks as code. */
function withCode(text: string): React.ReactNode[] {
  return text.split("`").map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className={styles.code}>
        {part}
      </code>
    ) : (
      part
    ),
  );
}

function Figures({ items }: { items: SourcedFigure[] }) {
  return (
    <dl className={styles.example}>
      {items.map((figure) => (
        <Stat
          key={figure.source.href}
          value={figure.value}
          label={
            <>
              {figure.label()}
              <TextLink variant="accent" href={figure.source.href} className={styles.marker}>
                {figure.source.name}
              </TextLink>
            </>
          }
        />
      ))}
    </dl>
  );
}

function Tools({ items }: { items: ToolLink[] }) {
  return (
    <ul className={styles.links}>
      {items.map((tool) => (
        <li key={tool.href} data-reveal>
          <RowLink href={tool.href}>
            <span className={styles.number}>{tool.type()}</span>
            <span className={styles.label}>{tool.label()}</span>
            <ArrowUpRight aria-hidden="true" className={layout.linkArrow} />
          </RowLink>
        </li>
      ))}
    </ul>
  );
}

/** The step drops take the intent icons' mixes in turn, so neighbouring steps differ. */
const stepScenes: Scene[] = [
  "icon-agents",
  "icon-tools",
  "icon-play",
  "icon-contact",
  "icon-unity",
];

function RequestPath() {
  return (
    <figure data-request-path data-reveal className={styles.panel}>
      <ol className={styles.steps}>
        {requestPath.steps.map((step, index) => (
          <li key={step.title()} data-reveal data-step className={styles.step}>
            {/* The same drop as the home page's intent icons: a changing shape filled with a
                live shader, the number crisp above it. */}
            <span aria-hidden="true" data-drop className={styles.drop}>
              <ShaderLayer
                scene={stepScenes[index % stepScenes.length]!}
                className={styles.shader}
              />
              {index + 1}
            </span>
            <div>
              <p className={styles.stepTitle}>{step.title()}</p>
              <p className={styles.detail}>{withCode(step.detail())}</p>
            </div>
          </li>
        ))}
      </ol>
      <figcaption className={styles.note}>
        {m.agents_path_caption()}{" "}
        <TextLink variant="accent" href={requestPath.source.href}>
          {requestPath.source.name}
        </TextLink>
      </figcaption>
    </figure>
  );
}

function PortfolioPulls({ items }: { items: PortfolioPull[] }) {
  return (
    <div>
      <h3 id="portfolio-pulls-heading" className={layout.subheading}>
        {m.agents_case_pulls_label()}
      </h3>
      <ul aria-labelledby="portfolio-pulls-heading" className={styles.list}>
        {items.map((pull) => (
          <li key={pull.number} data-reveal>
            <RowLink href={portfolioPullHref(pull.number)} className={styles.pull}>
              <span className={styles.pullNumber}>#{pull.number}</span>
              <span className={styles.description}>{pull.summary()}</span>
              <span className={styles.meta}>
                {pull.issue} · {m.agents_case_tests({ count: String(pull.tests) })}
              </span>
            </RowLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MethodChanges({ items }: { items: MethodChange[] }) {
  return (
    <div>
      <h3 id="method-changes-heading" className={layout.subheading}>
        {m.agents_evolution_changes_label()}
      </h3>
      <ul aria-labelledby="method-changes-heading" className={styles.list}>
        {items.map((change) => (
          <li key={change.number} data-reveal className={styles.change}>
            <TextLink
              variant="accent"
              href={agentSkillsPullHref(change.number)}
              className={styles.changeNumber}
            >
              <span className={layout.visuallyHidden}>agent-skills</span>#{change.number}
            </TextLink>
            <div className={styles.description}>
              <p className={styles.body}>{withCode(change.change())}</p>
              <p className={styles.detail}>
                {m.agents_evolution_gap()} {change.gap()}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NoteFigure({ picture }: { picture: NotePicture }) {
  const source = picture.source();
  return (
    <figure data-reveal>
      <Thumbnail
        src={picture.src}
        alt={picture.alt()}
        width={picture.width}
        height={picture.height}
      />
      <figcaption className={styles.source}>
        {withCode(picture.caption())}{" "}
        <TextLink variant="accent" href={source.href}>
          {source.name}
        </TextLink>
      </figcaption>
    </figure>
  );
}
