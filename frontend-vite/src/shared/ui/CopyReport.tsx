import { useState } from "react";

import { faultReport } from "@/platform/report";
import { copyText } from "@/platform/share";
import { cn } from "@/shared/lib/utils";

/** "Chép thông tin lỗi": what to send when something does not work */
export function CopyReport({
  problem,
  className,
}: {
  problem: string;
  className?: string;
}) {
  const [copied, setCopied] = useState<boolean | null>(null);
  return (
    <button
      type="button"
      onClick={async () => setCopied(await copyText(faultReport(problem)))}
      className={cn(
        "text-sm text-gray-400 underline-offset-4 hover:text-white hover:underline",
        className,
      )}
    >
      <span role="status">
        {copied === null
          ? "Chép thông tin lỗi"
          : copied
            ? "Đã chép, dán vào tin nhắn để gửi"
            : "Trình duyệt không cho chép"}
      </span>
    </button>
  );
}
