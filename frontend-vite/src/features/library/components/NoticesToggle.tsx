import { useEffect, useState } from "react";

import { hasCompanion, noticesOn, setNotices } from "@/platform/extension";
import { Toggle } from "@/shared/ui/Toggle";

/** "Báo khi có tập mới": done by the extension, so it works with the web closed. Nothing without the extension */
export function NoticesToggle() {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    if (hasCompanion())
      noticesOn().then(setOn, () => setOn(null));
  }, []);
  if (on === null) return null;
  return (
    <Toggle
      label="Báo khi có tập mới"
      hint="Extension kiểm tra 30 phút một lần, kể cả khi không mở Capynime"
      on={on}
      onChange={(next) => {
        setOn(next);
        setNotices(next).catch(() => setOn(!next));
      }}
    />
  );
}
