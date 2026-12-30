import { describe, expect, test } from "vite-plus/test";
import {
  createRefreshingCache,
  fetchContributions,
  readCalendar,
} from "../src/lib/github-activity";
import activity from "../src/content/github-activity.json";
import { useTestServer } from "./server";

const days = Array.from({ length: 365 }, (_, index) => ({
  date: new Date(Date.UTC(2025, 0, index + 1)).toISOString().slice(0, 10),
  contributionLevel: ["NONE", "SECOND_QUARTILE", "FOURTH_QUARTILE"][index % 3]!,
}));

function calendar(contributionDays = days, totalContributions = 5273) {
  const weeks = [
    { contributionDays: contributionDays.slice(7) },
    { contributionDays: contributionDays.slice(0, 7) },
  ];
  const contributionCalendar = { totalContributions, weeks };
  return { data: { user: { contributionsCollection: { contributionCalendar } } } };
}

describe("reading GitHub's contribution calendar", () => {
  test("takes the yearly total and every day's level, in date order", () => {
    const result = readCalendar(calendar());
    expect(result.total).toBe(5273);
    expect(result.days.map((day) => day.date)).toEqual(days.map((day) => day.date));
    expect(result.days.slice(0, 3).map((day) => day.level)).toEqual([0, 2, 4]);
  });

  test("rejects incomplete or malformed years before replacing the saved calendar", () => {
    expect(() => readCalendar(calendar(days.slice(1)))).toThrow();
    expect(() => readCalendar(calendar(days, -1))).toThrow();
    expect(() => readCalendar(calendar(days, 0.5))).toThrow();
    for (const date of ["2025-01-02", "2024-12-31", "2024-12-32"]) {
      expect(() =>
        readCalendar(calendar([{ date, contributionLevel: "NONE" }, ...days.slice(1)])),
      ).toThrow();
    }
    expect(() =>
      readCalendar(
        calendar([{ date: "2025-01-01", contributionLevel: "UNKNOWN" }, ...days.slice(1)]),
      ),
    ).toThrow();
  });

  test("refuses an answer without a calendar rather than showing an empty year", () => {
    expect(() => readCalendar({ errors: [{ message: "Bad credentials" }] })).toThrow(
      /Bad credentials/,
    );
    expect(() => readCalendar({ data: { user: null } })).toThrow();
  });

  test("asks GitHub's GraphQL API for the user's calendar, with the token", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const fake = async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return Response.json(calendar());
    };
    const result = await fetchContributions({ user: "Firzus", token: "t0ken", fetch: fake });
    expect(result.total).toBe(5273);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("https://api.github.com/graphql");
    expect(new Headers(calls[0]?.init.headers).get("authorization")).toBe("Bearer t0ken");
    expect(JSON.parse(calls[0]?.init.body as string).variables).toEqual({ login: "Firzus" });
  });

  test("reports a refused request with GitHub's status", async () => {
    const fake = async () => new Response("", { status: 401 });
    await expect(fetchContributions({ user: "Firzus", token: "x", fetch: fake })).rejects.toThrow(
      /401/,
    );
  });
});

describe("the weekly copy of the calendar kept by the server", () => {
  const week = 7 * 24 * 3600 * 1000;
  const hour = 3600 * 1000;

  function setup(load: () => Promise<string>) {
    let time = 0;
    let loads = 0;
    const cache = createRefreshingCache({
      initial: "saved",
      maxAge: week,
      retryAfter: hour,
      now: () => time,
      load: () => {
        loads++;
        return load();
      },
    });
    return {
      cache,
      advance: (ms: number) => (time += ms),
      loads: () => loads,
    };
  }

  test("answers at once with what it has, and refreshes it in the background", async () => {
    const { cache, loads } = setup(async () => "fresh");
    expect(cache.get()).toBe("saved");
    expect(cache.get()).toBe("saved");
    expect(loads()).toBe(1);
    await cache.settled();
    expect(cache.get()).toBe("fresh");
  });

  test("asks GitHub again only once the copy is a week old", async () => {
    const { cache, advance, loads } = setup(async () => "fresh");
    cache.get();
    await cache.settled();
    advance(week - 1);
    cache.get();
    expect(loads()).toBe(1);
    advance(2);
    cache.get();
    expect(loads()).toBe(2);
  });

  test("keeps the last copy when GitHub fails, and tries again an hour later", async () => {
    const { cache, advance, loads } = setup(async () => {
      throw new Error("down");
    });
    cache.get();
    await cache.settled();
    expect(cache.get()).toBe("saved");
    advance(hour - 1);
    cache.get();
    expect(loads()).toBe(1);
    advance(2);
    cache.get();
    expect(loads()).toBe(2);
  });
});

describe("the GitHub block of the home page", () => {
  const { page } = useTestServer();

  test.each([
    ["/", "fr-FR", "contributions sur les 12 derniers mois"],
    ["/en/", "en-US", "contributions in the last 12 months"],
  ])("on %s shows the saved year", async (path, locale, label) => {
    const el = (await page(path)).querySelector("[data-slot=github-activity]");
    expect(el?.querySelector("a[href='https://github.com/Firzus']")).toBeTruthy();
    expect(el?.text).toContain(activity.total.toLocaleString(locale));
    expect(el?.text).toContain(label);
    const date = activity.days.at(-1)!.date;
    const time = el?.querySelector("time");
    expect(time?.getAttribute("datetime")).toBe(date);
    expect(time?.text).toBe(
      new Date(date).toLocaleDateString(locale, { timeZone: "UTC", dateStyle: "long" }),
    );
    const cells = el?.querySelectorAll("[data-level]") ?? [];
    expect(cells.map((c) => c.getAttribute("data-level"))).toEqual(
      activity.days.map((day) => String(day.level)),
    );
  });

  test("replaces the three figures of the hero", async () => {
    const html = await page("/");
    expect(html.querySelector("section dl [data-slot=stat]")).toBeNull();
  });
});
