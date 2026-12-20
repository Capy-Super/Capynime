/** The source answered 403: its browser check wants the viewer, so asking again by itself changes nothing */
export const isRefused = (error: unknown) =>
  (error as { status?: number } | null | undefined)?.status === 403;

/** Query `retry`: up to `times` more tries, none once the source refused */
export const retryUnlessRefused =
  (times: number) => (failures: number, error: unknown) =>
    failures < times && !isRefused(error);
