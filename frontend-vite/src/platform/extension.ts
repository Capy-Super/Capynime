// What the Capynime extension does for the web besides requests (avs-helper-extension/lib/contentScripts/index.ts
// "capy:ask"): new-episode notices and the popup's list. Absent in the Android
// app and with an older extension; every caller checks `hasCompanion` first.
import { useHistoryStore } from "@/core/stores/history";

export const hasCompanion = () =>
  document.documentElement.dataset.capyApp === "1";

type Ask =
  | { type: "library"; library: unknown }
  | { type: "popup" }
  | { type: "notify"; on: boolean };
type Answer = {
  id: string;
  reply:
    | { ok: true; res?: unknown }
    | { ok: false; error: { message: string } };
};

function ask<T = void>(message: Ask): Promise<T> {
  return new Promise((resolve, reject) => {
    const id = crypto.randomUUID();
    const done = () => {
      clearTimeout(timer);
      document.removeEventListener("capy:answer", onAnswer);
    };
    const onAnswer = (event: Event) => {
      const { detail } = event as CustomEvent<Answer>;
      if (detail.id !== id) return;
      done();
      if (detail.reply.ok) resolve(detail.reply.res as T);
      else reject(new Error(detail.reply.error.message));
    };
    const timer = setTimeout(() => {
      done();
      reject(new Error("Extension không trả lời"));
    }, 10_000);
    document.addEventListener("capy:answer", onAnswer);
    document.dispatchEvent(
      new CustomEvent("capy:ask", { detail: { id, message } }),
    );
  });
}

export const noticesOn = async () =>
  (await ask<{ notify: boolean }>({ type: "popup" })).notify;
export const setNotices = (on: boolean) => ask({ type: "notify", on });

/** What the popup and the notices need of the library, and no more of it */
export function companionLibrary({
  favorites,
  reminders,
  history,
}: Pick<
  ReturnType<typeof useHistoryStore.getState>,
  "favorites" | "reminders" | "history"
>) {
  const followed = new Map(
    [...favorites.filter((item) => item.status !== "done"), ...reminders].map(
      ({ slug, title }) => [slug, { slug, title }],
    ),
  );
  return {
    followed: [...followed.values()],
    watching: history
      .slice(0, 5)
      .map(({ slug, title, episodeSlug, episodeName }) => ({
        slug,
        title,
        ep: episodeSlug,
        episode: episodeName,
      })),
  };
}

/** Keeps the extension's copy up to date while the web is open */
export function shareLibrary() {
  if (!hasCompanion()) return;
  let last = "";
  let timer: ReturnType<typeof setTimeout> | undefined;
  const send = () => {
    const library = companionLibrary(useHistoryStore.getState());
    const text = JSON.stringify(library);
    if (text === last) return;
    last = text;
    void ask({ type: "library", library }).catch(() => {
      last = ""; // the next change tries again
    });
  };
  send();
  useHistoryStore.subscribe(() => {
    clearTimeout(timer);
    timer = setTimeout(send, 2_000);
  });
}
