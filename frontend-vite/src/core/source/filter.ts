// The source's own filter, as a list path: /danh-sach/<type>/<genre-genre>/<season>/<year>/?sort=<order>, "all" where
// nothing is picked. Being a path, it is browsed, paged, linked and kept in the address like any other list.

export interface ListFilter {
  type?: string;
  genres: string[];
  season?: string;
  year?: string;
  sort?: string;
}

export interface FilterOption {
  text: string;
  value: string;
}
export type FilterOptions = Record<"type" | "genres" | "season" | "year" | "sort", FilterOption[]>;

const PART = "[\\w]+(?:-[\\w]+)*";
export const FILTER_PATH = new RegExp(
  `^/danh-sach/(${PART})/(${PART})/(${PART})/(${PART})/(?:\\?sort=(${PART}))?$`,
);

export const NO_FILTER: ListFilter = { genres: [] };

export const filterPath = ({ type, genres, season, year, sort }: ListFilter) =>
  `/danh-sach/${type || "all"}/${genres.join("-") || "all"}/${season || "all"}/${year || "all"}/${sort ? `?sort=${sort}` : ""}`;

/** The filter a list path stands for, or null for the source's other lists */
export function parseFilterPath(path: string): ListFilter | null {
  const match = path.match(FILTER_PATH);
  if (!match) return null;
  const [type, genres, season, year, sort] = match.slice(1);
  const picked = (value: string) => (value === "all" ? undefined : value);
  return {
    type: picked(type),
    genres: picked(genres)?.split("-") ?? [],
    season: picked(season),
    year: picked(year),
    sort,
  };
}

/** Page `page` of a filter path: the page goes before the sort order */
export const filterPage = (path: string, page: number) => {
  const [list, sort] = path.split("?");
  return `${list}trang-${page}.html${sort ? `?${sort}` : ""}`;
};
