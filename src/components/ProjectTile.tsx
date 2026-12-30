import styles from "./ProjectTile.module.css";
import { ArrowRight } from "iconoir-react";
import type * as React from "react";
import { projectHref, type Picture, type Project } from "../content/projects";
import { cn } from "../lib/utils";
import { Thumbnail } from "./ui/thumbnail";

interface ProjectTileProps extends React.ComponentProps<"li"> {
  project: Project;
  picture?: Picture;
}

/**
 * A project reduced to its picture and name, for pointing to a project the reader has already met
 * as a full card. The whole tile is clickable, but the link wraps the name only, so its accessible
 * name stays the project's and not the picture's description.
 */
export function ProjectTile({ project, picture, className, ...props }: ProjectTileProps) {
  return (
    <li data-project-card data-reveal className={cn(styles.tile, className)} {...props}>
      {picture && (
        <Thumbnail
          src={picture.src}
          alt={picture.alt()}
          width={picture.width}
          height={picture.height}
          data-transition-picture
          className={styles.picture}
        />
      )}
      <a href={projectHref(project.slug)} className={styles.title}>
        {project.name}
      </a>
      <ArrowRight aria-hidden="true" className={styles.arrow} />
    </li>
  );
}
