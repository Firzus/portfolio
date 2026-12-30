import styles from "./HomeHero.module.css";
import { contact } from "../../content/contact";
import { projects, projectHref } from "../../content/projects";
import { gutter } from "../../lib/layout";
import { cn } from "../../lib/utils";
import { m } from "../../paraglide/messages.js";
import { ShaderLayer, useHover } from "../motion/shaders/ShaderLayer";
import { LinkButton } from "../ui/link-button";
import { GithubActivity } from "./GithubActivity";

export function HomeHero() {
  return (
    <section className={styles.hero}>
      <div className={cn(gutter, styles.intro)}>
        {/* The name stays in the header; the heading still carries it for screen readers. */}
        <h1 className={styles.title}>
          <span data-accessible-name className={styles.name}>
            Lilian PRIEU,{" "}
          </span>
          {m.job_title()}
        </h1>
        <p className={styles.lead}>{m.home_hero_lead()}</p>
        <div className={styles.actions}>
          <LinkButton href="#projects">{m.home_hero_projects_cta()}</LinkButton>
          <LinkButton href={contact.email} variant="outline">
            {m.home_hero_contact_cta()}
          </LinkButton>
        </div>
        <GithubActivity />
      </div>
      <HeroPictures />
    </section>
  );
}

/** One picture per project beside the title, each opening its page, over a liquid shader. */
function HeroPictures() {
  const { hover, bind } = useHover();
  return (
    <div {...bind} className={styles.artwork}>
      <ShaderLayer scene="hero" hover={hover} className={styles.shader} />
      <ul className={styles.grid}>
        {projects.map((project, index) => {
          const picture = project.pictures[0];
          if (!picture) return null;
          const first = index === 0;
          return (
            <li key={project.slug} className={first ? styles.featured : styles.tile}>
              <a href={projectHref(project.slug)} className={styles.link}>
                {/* Decorative here: the label below names the link and its project. */}
                <img
                  src={picture.src}
                  alt=""
                  width={picture.width}
                  height={picture.height}
                  loading={first ? "eager" : "lazy"}
                  fetchPriority={first ? "high" : "auto"}
                  data-transition-picture
                  className={styles.image}
                />
                <span className={styles.caption}>
                  {project.name} <span className={styles.hint}>· {project.kind()}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
