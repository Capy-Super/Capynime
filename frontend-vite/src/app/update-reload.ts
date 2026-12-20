interface Navigation {
  state: { location: { pathname: string } };
  subscribe: (
    event: "onResolved",
    listener: (event: { toLocation: { pathname: string } }) => void,
  ) => () => void;
}

/** A new deploy took over this tab: reload into it now or, while an episode is on screen, once the viewer leaves it */
export function reloadIntoUpdate(router: Navigation, reload: () => void) {
  if (router.state.location.pathname !== "/watch") return reload();
  const stop = router.subscribe("onResolved", ({ toLocation }) => {
    if (toLocation.pathname === "/watch") return;
    stop();
    reload();
  });
}
