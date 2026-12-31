import styles from "./SiteFooter.module.css";
import { Github, Linkedin, Mail } from "./ui/icons";
import { contact } from "../content/contact";
import layout from "../lib/layout.module.css";
import { cn } from "../lib/utils";
import { m } from "../paraglide/messages.js";
import { NameMark } from "./motion/NameMark";
import { ShaderLayer, useHover } from "./motion/shaders/ShaderLayer";
import { navLinks } from "./navigation";
import { TextLink } from "./ui/text-link";

/**
 * The end of every page: the sections and the contacts over a glow of the site's liquid, rising
 * from the bottom right, and Lilian's name across the whole width in the hand lettering of the
 * loading screen, melting into the glow.
 */
export function SiteFooter() {
  const { hover, bind } = useHover();
  const contacts = [
    { href: contact.linkedin, label: m.contact_linkedin(), Icon: Linkedin },
    { href: contact.email, label: m.contact_email(), Icon: Mail },
    { href: contact.github, label: m.contact_github(), Icon: Github },
  ];

  return (
    <footer className={styles.footer}>
      <div {...bind} className={styles.panel}>
        <div data-footer-glow className={styles.glow}>
          <ShaderLayer scene="hero" hover={hover} />
        </div>
        <div className={cn(layout.gutter, styles.content)}>
          <nav aria-label={m.footer_nav_label()}>
            <ul className={styles.contact}>
              {navLinks().map((link) => (
                <li key={link.item}>
                  <a href={link.href} className={styles.email}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <section aria-labelledby="contact-heading" className={styles.navigation}>
            <h2 id="contact-heading" className={styles.heading}>
              {m.contact_heading()}
            </h2>
            <ul className={styles.links}>
              {contacts.map(({ href, label, Icon }) => (
                <li key={href}>
                  <TextLink href={href} data-contact>
                    <Icon className={styles.icon} aria-hidden="true" />
                    {label}
                  </TextLink>
                </li>
              ))}
            </ul>
            <p className={styles.copyright}>Lilian PRIEU · {m.job_title()}</p>
          </section>
        </div>
        <div data-footer-name className={cn(layout.gutter, styles.signature)}>
          <NameMark fade className={styles.mark} />
        </div>
      </div>
    </footer>
  );
}
