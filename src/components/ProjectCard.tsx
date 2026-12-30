import styles from "./ProjectCard.module.css";
import { ArrowRight } from "iconoir-react";
import type * as React from "react";
import { projectHref, type Picture, type Project } from "../content/projects";
import { cn } from "../lib/utils";
import { m } from "../paraglide/messages.js";
import { Chip } from "./ui/chip";
import { Thumbnail } from "./ui/thumbnail";

interface ProjectCardProps extends React.ComponentProps<"li"> {
  project: Project;
  picture?: Picture;
}

/** A project in a list of cards: picture, name, summary, facts and the link to its page. */
export function ProjectCard({ project, picture, className, ...props }: ProjectCardProps) {
  return (
    <li data-project-card data-reveal className={cn(styles.card, className)} {...props}>
      {picture && (
        <Thumbnail
          src={picture.src}
          alt={picture.alt()}
          width={picture.width}
          height={picture.height}
          data-transition-picture
        />
      )}
      <h3 className={styles.title}>{project.name}</h3>
      <p className={styles.summary}>{project.summary()}</p>
      <ul className={styles.tags}>
        {project.tags.map((tag) => (
          <li key={tag()}>
            <Chip>{tag()}</Chip>
          </li>
        ))}
      </ul>
      <a href={projectHref(project.slug)} className={styles.link}>
        {m.home_project_link({ name: project.name })}
        <ArrowRight aria-hidden="true" className={styles.arrow} />
      </a>
    </li>
  );
}
