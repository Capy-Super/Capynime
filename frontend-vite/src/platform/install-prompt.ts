// "Cài ứng dụng": Chromium offers the installation once, early; it is kept until the viewer asks for it in Settings.
type InstallEvent = Event & { prompt: () => Promise<unknown> };

let offer: InstallEvent | null = null;
const listeners = new Set<() => void>();
const set = (next: InstallEvent | null) => {
  offer = next;
  for (const listener of listeners) listener();
};

export function watchInstallPrompt() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    set(event as InstallEvent);
  });
  window.addEventListener("appinstalled", () => set(null));
}

export const subscribeInstall = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
export const canInstall = () => offer !== null;

export async function install() {
  const event = offer;
  set(null); // an offer can be used once
  await event?.prompt();
}
