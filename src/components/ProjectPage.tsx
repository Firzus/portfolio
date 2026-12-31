import styles from "./ProjectPage.module.css";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "./ui/icons";
import { contact } from "../content/contact";
import { projects, type Picture, type Project } from "../content/projects";
import layout from "../lib/layout.module.css";
import { cn } from "../lib/utils";
import { m } from "../paraglide/messages.js";
import { localizeHref } from "../paraglide/runtime.js";
import { ShaderLayer, useHover } from "./motion/shaders/ShaderLayer";
import { AtelierDemo } from "./atelier-demo/AtelierDemo";
import { ProjectTile } from "./ProjectTile";
import { Band } from "./ui/band";
import {
  Carousel,
  CarouselControl,
  CarouselCount,
  CarouselSlide,
  CarouselViewport,
} from "./ui/carousel";
import { Chip } from "./ui/chip";
import { LinkButton } from "./ui/link-button";
import { RowLink } from "./ui/row-link";
import { Stat } from "./ui/stat";
import { Thumbnail } from "./ui/thumbnail";

/** A project's case study: what it is, Lilian's role, what was built, pictures and links. */
export function ProjectPage({ project }: { project: Project }) {
  const shown = project.demo
    ? project.pictures.filter((picture) => !picture.reproducedByDemo)
    : project.pictures;
  // A demo or a poster stands at the top; every remaining picture then goes to the gallery.
  const staged = Boolean(project.demo || project.poster);
  const [lead, ...rest] = shown;
  const pictures = staged ? shown : rest;
  return (
    <main>
      <ProjectHero project={project} picture={staged ? undefined : lead} />

      <Band aria-labelledby="context-heading">
        <div className={layout.sectionGrid}>
          <h2 data-reveal id="context-heading" className={cn(layout.sectionHeading, styles.narrow)}>
            {m.project_context_heading()}
          </h2>
          <div className={styles.paragraphs}>
            {project.context.map((paragraph) => (
              <p key={paragraph()}>{paragraph()}</p>
            ))}
          </div>
        </div>
      </Band>

      <Band aria-labelledby="role-heading">
        <div className={styles.role}>
          <div className={styles.narrow}>
            <h2 data-reveal id="role-heading" className={layout.sectionHeading}>
              {m.project_role_heading()}
            </h2>
            <p className={styles.description}>{project.role()}</p>
            <ul className={styles.tags}>
              {project.stack.map((name) => (
                <li key={name} data-reveal>
                  <Chip>{name}</Chip>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.wide}>
            <h2 data-reveal id="built-heading" className={layout.subheading}>
              {m.project_built_heading()}
            </h2>
            <ul aria-labelledby="built-heading" className={styles.list}>
              {project.built.map((item) => (
                <li key={item()} data-reveal className={styles.item}>
                  {item()}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Band>

      {project.demo === "atelier-inspector" && (
        <Band aria-labelledby="demo-heading">
          <div className={styles.demo}>
            <div className={styles.narrow}>
              <h2 data-reveal id="demo-heading" className={layout.sectionHeading}>
                {m.project_atelier_demo_heading()}
              </h2>
              <p className={styles.description}>{m.project_atelier_demo_intro()}</p>
            </div>
            <div className={styles.preview}>
              <AtelierDemo />
            </div>
          </div>
        </Band>
      )}

      {pictures.length > 0 && project.gallery === "carousel" && (
        <Band className={styles.gallery}>
          <Carousel
            count={pictures.length}
            aria-labelledby="pictures-heading"
            aria-roledescription={m.carousel_role()}
          >
            <div className={cn(layout.gutter, styles.toolbar)}>
              <h2 data-reveal id="pictures-heading" className={layout.sectionHeading}>
                {m.project_pictures_heading()}
              </h2>
              <div className={styles.controls}>
                <CarouselCount className={styles.count} />
                <CarouselControl direction="previous" aria-label={m.carousel_previous()}>
                  <ArrowLeft aria-hidden="true" className={styles.icon} />
                </CarouselControl>
                <CarouselControl direction="next" aria-label={m.carousel_next()}>
                  <ArrowRight aria-hidden="true" className={styles.icon} />
                </CarouselControl>
              </div>
            </div>
            <CarouselViewport data-reveal className={styles.slides}>
              {pictures.map((picture, index) => (
                <CarouselSlide
                  key={picture.src}
                  index={index}
                  aria-roledescription={m.carousel_slide_role()}
                  aria-label={m.carousel_position({
                    position: index + 1,
                    count: pictures.length,
                  })}
                >
                  <img
                    src={picture.src}
                    alt={picture.alt()}
                    width={picture.width}
                    height={picture.height}
                    loading="lazy"
                    decoding="async"
                    className={styles.video}
                  />
                </CarouselSlide>
              ))}
            </CarouselViewport>
          </Carousel>
        </Band>
      )}

      {pictures.length > 0 && project.gallery !== "carousel" && (
        <Band aria-labelledby="pictures-heading">
          <h2 data-reveal id="pictures-heading" className={layout.sectionHeading}>
            {m.project_pictures_heading()}
          </h2>
          <ul className={styles.pictures}>
            {pictures.map((picture) => (
              <li key={picture.src} data-reveal className={styles.lastPicture}>
                <ProjectFigure picture={picture} />
              </li>
            ))}
          </ul>
        </Band>
      )}

      {project.code && (
        <Band aria-labelledby="code-heading">
          <div className={layout.sectionGrid}>
            <div className={styles.narrow}>
              <h2 data-reveal id="code-heading" className={layout.sectionHeading}>
                {m.project_code_heading()}
              </h2>
              <p className={styles.description}>{project.code.intro()}</p>
            </div>
            <figure className={styles.code}>
              <figcaption id="code-name" className={styles.filename}>
                {project.code.fileName}
              </figcaption>
              {/* Focusable, so the keyboard can scroll its long lines sideways. */}
              <pre tabIndex={0} aria-labelledby="code-name" className={styles.snippet}>
                <code>{project.code.source}</code>
              </pre>
            </figure>
          </div>
        </Band>
      )}

      <Band aria-labelledby="links-heading">
        <div className={layout.sectionGrid}>
          <h2 data-reveal id="links-heading" className={cn(layout.sectionHeading, styles.narrow)}>
            {m.project_links_heading()}
          </h2>
          <ul className={layout.linkList}>
            {project.links.map((link) => (
              <li key={link.href} data-reveal>
                <RowLink href={link.href}>
                  <span className={layout.linkLabel}>{link.type()}</span>
                  <span className={styles.value}>{link.label()}</span>
                  <ArrowUpRight aria-hidden="true" className={layout.linkArrow} />
                </RowLink>
              </li>
            ))}
            <li>
              <RowLink href={contact.email}>
                <span className={layout.linkLabel}>{m.contact_email()}</span>
                <span className={styles.value}>{m.project_contact_row()}</span>
                <ArrowRight aria-hidden="true" className={layout.linkArrow} />
              </RowLink>
            </li>
          </ul>
        </div>
      </Band>

      <Band aria-labelledby="others-heading">
        <h2 data-reveal id="others-heading" className={layout.sectionHeading}>
          {m.project_others_heading()}
        </h2>
        <ul className={styles.others}>
          {projects
            .filter((other) => other.slug !== project.slug)
            .map((other) => (
              <ProjectTile
                key={other.slug}
                project={other}
                picture={other.pictures[0]}
                className={layout.tileDivider}
              />
            ))}
        </ul>
      </Band>
    </main>
  );
}

function ProjectHero({ project, picture }: { project: Project; picture?: Picture }) {
  const [primary] = project.links;
  const stage = useHover();
  return (
    <section className={layout.hero}>
      <div className={cn(layout.gutter, styles.intro)}>
        <h1 className={layout.pageTitle}>{project.name}</h1>
        <p className={layout.pageMeta}>
          {project.kind()} · {project.period()}
        </p>
        <p className={styles.summary}>{project.summary()}</p>
        {project.signature && (
          <p lang="en" className={styles.details}>
            {project.signature()}
          </p>
        )}
        <div className={layout.actionGroup}>
          {primary && (
            <LinkButton href={primary.href}>
              {primary.label()}
              <ArrowUpRight aria-hidden="true" className={styles.icon} />
            </LinkButton>
          )}
          <LinkButton href={`${localizeHref("/")}#projects`} variant="outline">
            <ArrowLeft aria-hidden="true" className={styles.icon} />
            {m.project_all_link()}
          </LinkButton>
        </div>
        <dl className={styles.stats}>
          {project.stats.map((stat) => (
            <Stat key={stat.label()} value={stat.value()} label={stat.label()} />
          ))}
        </dl>
      </div>
      {project.demo === "atelier-inspector" && (
        // Atelier is presented with its own brand: its logo on its signature gradient, live.
        <div {...stage.bind} data-atelier-stage className={styles.art}>
          <ShaderLayer scene="atelier" hover={stage.hover} className={styles.shader} />
          <img
            src="/images/projects/atelier/brand/atelier-lockup-vertical.svg"
            alt=""
            width={100}
            height={148}
            className={styles.mark}
          />
        </div>
      )}
      {project.poster && (
        <div data-project-stage className={styles.frame}>
          <img
            src={project.poster.src}
            alt={project.poster.alt()}
            width={project.poster.width}
            height={project.poster.height}
            fetchPriority="high"
            className={styles.overlay}
          />
        </div>
      )}
      {picture && (
        <div className={styles.caption}>
          <ProjectFigure picture={picture} eager className={styles.image} />
        </div>
      )}
    </section>
  );
}

interface ProjectFigureProps {
  picture: Picture;
  /** Loads at once, for the picture seen when the page opens. */
  eager?: boolean;
  className?: string;
}

function ProjectFigure({ picture, eager = false, className }: ProjectFigureProps) {
  return (
    <figure className={className}>
      <Thumbnail
        src={picture.src}
        alt={picture.alt()}
        width={picture.width}
        height={picture.height}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        // The hero picture receives the clicked project picture in the page transition.
        data-transition-hero={eager || undefined}
      />
    </figure>
  );
}
