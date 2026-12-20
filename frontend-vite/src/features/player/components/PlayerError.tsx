import { AlertCircle, RotateCw } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { CopyReport } from "@/shared/ui/CopyReport";
import { REFUSED_HINT, VerifySourceLink } from "@/shared/ui/LoadError";

/** Over the player once it failed for good (the automatic retry did not help either) */
export function PlayerError({
  refused,
  problem,
  onRetry,
}: {
  refused?: boolean;
  /** what failed, for "Chép thông tin lỗi" */
  problem: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black p-6 text-center"
    >
      <AlertCircle className="h-14 w-14 text-primaryRed" aria-hidden />
      <div>
        <h4 className="text-lg font-bold text-white">
          Không tải được nguồn phát
        </h4>
        <p className="mt-1 max-w-md text-sm text-gray-400">
          {refused ? REFUSED_HINT : "Bấm tải lại để thử lấy lại nguồn phát."}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {refused && <VerifySourceLink />}
        {onRetry && (
          <Button
            variant="unstyled"
            size="unstyled"
            onClick={onRetry}
            className="h-10 rounded-full bg-white px-6 font-semibold text-black hover:bg-white/90"
          >
            <RotateCw className="mr-2 h-4 w-4" aria-hidden />
            Tải lại video
          </Button>
        )}
      </div>
      <CopyReport problem={problem} />
    </div>
  );
}
