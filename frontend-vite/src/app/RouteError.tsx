import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";

import { LoadError } from "@/shared/ui/LoadError";

/** A page that threw while loading or drawing */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <LoadError
      className="mx-4 my-20 sm:mx-auto"
      title="Trang này chưa tải được"
      error={error}
      onRetry={() => {
        reset();
        void router.invalidate();
      }}
    />
  );
}
