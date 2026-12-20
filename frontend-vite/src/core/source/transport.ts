import {
  core,
  type SourceRequest,
  type SourceResponse,
} from "@/core/configure";
import { C_URL, HOST_CURL } from "@/core/source/hosts";
import { request } from "@/core/source/request";
import {
  adoptSourceHost,
  isSourceHome,
  refererReady,
  resolveSourceHost,
  sourceOrigin,
} from "@/core/source/source-host";

const retryable = (error: unknown) => {
  const status = (error as { status?: number } | null)?.status;
  return status === undefined || status === 0 || status >= 500;
};

/** A GET with no answer after this long: look for another host meanwhile, the first answer wins */
const SLOW_MS = 4_000;
/** ...but at most once in this time: on a slow network every request is late, and a round probes every known host */
const ROUND_GAP_MS = 30_000;
let lastRound = Number.NEGATIVE_INFINITY;

async function orElsewhere(
  first: Promise<SourceResponse>,
  elsewhere: () => Promise<SourceResponse>,
): Promise<SourceResponse> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const slow = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), SLOW_MS);
  });
  const early = await Promise.race([first, slow]).finally(() =>
    clearTimeout(timer),
  );
  if (early) return early;
  if (Date.now() - lastRound < ROUND_GAP_MS) return first;
  lastRound = Date.now();
  return Promise.any([first, elsewhere()]).catch(() => first);
}

async function send(
  method: "get" | "post",
  input: SourceRequest,
): Promise<SourceResponse> {
  if (!core().transport.version)
    throw Object.assign(
      new Error("Trang web cần extension AVS Helper để hoạt động bình thường"),
      { extesionNotExists: true },
    );
  const initialHost = HOST_CURL;
  const isSource = Boolean(sourceOrigin(input.url));
  const run = async (attempt: SourceRequest) => {
    const response = await request(method, attempt);
    if (response.status !== 200 && response.status !== 201) throw response;
    if (isSource) {
      const final = sourceOrigin(response.url);
      if (!final) throw new Error("Untrusted source redirect");
      // a dropped domain can still answer 200 with a parking page: not the source, so look for where it went
      if (new URL(attempt.url).pathname === "/" && !isSourceHome(response))
        throw new Error("Trang chủ của nguồn không có dữ liệu");
      if (final !== HOST_CURL) {
        // AJAX/detail responses lack home markers; verify the final host's home before adopting.
        const home = isSourceHome(response)
          ? response
          : await request(
              "get",
              { url: `https://${final}/#animevsub-vsub` },
              6_000,
            );
        if (!isSourceHome(home) || sourceOrigin(home.url) !== final)
          throw new Error("Invalid source redirect");
        await adoptSourceHost(final);
      }
    }
    return response;
  };
  const on = (host: string) => {
    const url = new URL(input.url);
    url.host = host;
    return run({ ...input, url: url.href });
  };
  if (isSource) await refererReady();
  try {
    // never for a POST: a comment or a sign-in must not be sent twice
    return await (isSource && method === "get"
      ? orElsewhere(run(input), async () => {
          const next = await resolveSourceHost(undefined, initialHost);
          if (!next) throw new Error("No other source host answers");
          return on(next);
        })
      : run(input));
  } catch (error) {
    if (
      !isSource ||
      !retryable(error) ||
      (typeof navigator !== "undefined" && navigator.onLine === false)
    )
      throw error;
    const next =
      HOST_CURL !== initialHost
        ? HOST_CURL
        : await resolveSourceHost(undefined, initialHost);
    if (!next) throw error;
    return on(next);
  }
}

/** Absolute third-party requests remain untouched; source paths follow the live origin. */
export function get(
  url: string | SourceRequest,
  headers?: Record<string, string>,
) {
  return send(
    "get",
    typeof url === "object"
      ? url
      : {
          url: url.includes("://") ? url : `${C_URL}${url}#animevsub-vsub`,
          headers,
        },
  );
}

export function post(
  url: string,
  data: Record<string, number | string | boolean>,
  headers?: Record<string, string>,
) {
  return send("post", { url: `${C_URL}${url}#animevsub-vsub`, data, headers });
}
