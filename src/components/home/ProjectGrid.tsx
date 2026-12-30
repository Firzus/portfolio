import styles from "./ProjectGrid.module.css";
import layout from "../../lib/layout.module.css";
import { projects } from "../../content/projects";
import { m } from "../../paraglide/messages.js";
import { ProjectCard } from "../ProjectCard";
import { Band } from "../ui/band";

export function ProjectGrid() {
  return (
    <Band id="projects" aria-labelledby="projects-heading">
      <h2 id="projects-heading" data-reveal className={layout.sectionHeading}>
        {m.home_projects_heading()}
      </h2>
      <p className={styles.intro}>{m.home_projects_intro()}</p>
      <ul className={styles.grid}>
        {projects.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
            // The first picture already stands beside the hero; the card shows the next one.
            picture={project.pictures[1] ?? project.pictures[0]}
            className={layout.tileDivider}
          />
        ))}
      </ul>
    </Band>
  );
}
