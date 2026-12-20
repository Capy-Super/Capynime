import { parse } from "@/core/configure";
import { cached, page } from "@/core/source/cached";
import { BROWSE_PATH } from "@/core/source/endpoints/menu/parse";
import { FILTER_PATH, filterPage, type FilterOptions } from "@/core/source/filter";

/** One page of any list the source menu links to (the paths come from the menu endpoint) */
export async function Browse(path: string, pageNumber = 1) {
  const filtered = FILTER_PATH.test(path);
  if (!filtered && !BROWSE_PATH.test(path))
    throw new Error(`Unsupported list path: ${path}`);

  const url = filtered
    ? filterPage(path, pageNumber)
    : pageNumber > 1 && path.endsWith("/")
      ? `${path}trang-${pageNumber}.html`
      : path;

  return cached(`browse ${url}`, async () => {
    const html = await page(url);
    if (path.startsWith("/bang-xep-hang/"))
      return { kind: "ranking" as const, items: await parse("ranking", html) };

    const { items, curPage, maxPage } = await parse(
      "list",
      html,
      Date.now(),
      true,
    );
    return { kind: "list" as const, items, curPage, maxPage };
  });
}

// any plain list carries the filter form next to its titles
const FILTER_FROM = "/anime-bo/";

/** What the source can filter by; groups it does not show come back empty */
export async function Filters(): Promise<FilterOptions> {
  const parsed = await parse("list", await page(FILTER_FROM), Date.now(), false);
  const form = "filter" in parsed ? parsed.filter : undefined;
  const clean = (options: ({ text: string; value?: string } | undefined)[] = []) =>
    options.flatMap((option) =>
      // the value becomes part of a path: nothing but the characters of one
      option?.value && /^[\w]+(-[\w]+)*$/.test(option.value)
        ? [{ text: option.text.trim(), value: option.value }]
        : [],
    );
  return {
    type: clean(form?.typer),
    genres: clean(form?.gener),
    season: clean(form?.seaser),
    year: clean(form?.year),
    sort: clean(form?.sorter),
  };
}
