import styles from "./GithubActivity.module.css";
import { getRouteApi } from "@tanstack/react-router";
import { ArrowUpRight, Github } from "../ui/icons";
import { contact } from "../../content/contact";
import type { GithubActivityData } from "../../lib/github-activity-fn";
import { cn } from "../../lib/utils";
import { m } from "../../paraglide/messages.js";
import { getLocale } from "../../paraglide/runtime.js";
import { TextLink } from "../ui/text-link";

const phoneWeeks = 26;

/** Columns of seven days, Sunday first as on GitHub, with the empty days before the first one. */
function weeks(activity: GithubActivityData) {
  const first = new Date(`${activity.days[0]?.date}T00:00:00Z`);
  const padded = [...Array<undefined>(first.getUTCDay()).fill(undefined), ...activity.days];
  const columns: (typeof padded)[] = [];
  for (let i = 0; i < padded.length; i += 7) columns.push(padded.slice(i, i + 7));
  return columns;
}

/**
 * The month a column starts, when it differs from the previous column's. A month starting in the
 * last two columns has no room for its name.
 */
function monthStarts(columns: ReturnType<typeof weeks>, locale: string) {
  const format = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  let previous = -1;
  return columns.map((column, x) => {
    const day = column.find(Boolean);
    if (!day || x > columns.length - 3) return undefined;
    const date = new Date(`${day.date}T00:00:00Z`);
    const month = date.getUTCMonth();
    if (month === previous) return undefined;
    previous = month;
    return format.format(date);
  });
}

const home = getRouteApi("/");

/**
 * Lilian's public GitHub year, loaded by the home route (see lib/github-activity-fn.ts): the
 * calendar of contributions, coloured like GitHub's but in the site's palette, and the yearly
 * total. The calendar is decoration for the total, so assistive technology reads the total only.
 */
export function GithubActivity() {
  const activity = home.useLoaderData();
  const locale = getLocale();
  const lastDate = activity.days.at(-1)!.date;
  const columns = weeks(activity);
  const months = monthStarts(columns, locale);
  // A phone shows the last half-year only: the whole year would shrink each day to a few pixels.
  const phoneHidden = (x: number) => x < columns.length - phoneWeeks && styles.older;
  return (
    <div data-slot="github-activity" className={styles.activity}>
      <div className={styles.header}>
        <Github aria-hidden="true" className={styles.icon} />
        <span>
          {m.home_github_label()} <span className={styles.account}>@{activity.user}</span>
        </span>
        <TextLink href={contact.github} className={styles.profile}>
          {m.home_github_profile()}
          <ArrowUpRight aria-hidden="true" className={styles.arrow} />
        </TextLink>
      </div>
      <div aria-hidden="true" className={styles.calendar}>
        <div data-slot="contribution-grid" className={styles.grid}>
          {columns.flatMap((column, x) =>
            column.map((day, y) =>
              day ? (
                <span
                  key={day.date}
                  data-level={day.level}
                  className={cn(styles.day, phoneHidden(x))}
                />
              ) : (
                <span key={`${x}-${y}`} className={cn(phoneHidden(x))} />
              ),
            ),
          )}
        </div>
        <div className={styles.months}>
          {months.map((month, x) => (
            <span key={x} className={cn(styles.month, phoneHidden(x))}>
              {month && (
                // Node and the browser can word a short month differently; either is right.
                <span suppressHydrationWarning className={styles.label}>
                  {month}
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
      <p className={styles.summary}>
        <span className={styles.total}>{activity.total.toLocaleString(locale)}</span>
        <span className={styles.caption}>
          {m.home_github_total()}{" "}
          <time dateTime={lastDate} suppressHydrationWarning>
            {new Date(lastDate).toLocaleDateString(locale, { timeZone: "UTC", dateStyle: "long" })}
          </time>
        </span>
      </p>
    </div>
  );
}
