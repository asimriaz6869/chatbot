import { Timer, LogOut, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  countdown: number;
  onKeepOnline: () => void;
  onLogout: () => void;
}

export default function InactivityWarning({ countdown, onKeepOnline, onLogout }: Props) {
  const minutes = Math.floor(countdown / 60);
  const seconds = countdown % 60;
  const timeStr = minutes > 0
    ? `${minutes}:${seconds.toString().padStart(2, "0")}`
    : `${seconds}s`;
  const progress = Math.max(0, Math.min(100, (countdown / 60) * 100));

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/60 backdrop-blur-lg animate-in fade-in duration-300">
      <div className="w-full max-w-md mx-4 bg-card border rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        {/* Progress bar */}
        <div className="h-1 bg-secondary">
          <div
            className="h-full bg-warning transition-all duration-1000 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-8 text-center space-y-5">
          {/* Icon */}
          <div className="mx-auto h-16 w-16 rounded-2xl bg-warning/10 flex items-center justify-center border border-warning/20">
            <Timer className="h-8 w-8 text-warning" />
          </div>

          {/* Title */}
          <div>
            <h2 className="text-lg font-bold">You are inactive</h2>
            <p className="text-sm text-muted-foreground mt-1">
              You will be logged out in
            </p>
          </div>

          {/* Countdown */}
          <div className="text-4xl font-bold font-mono text-warning tabular-nums">
            {timeStr}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2.5 pt-2">
            <Button
              onClick={onKeepOnline}
              className="w-full h-11 rounded-xl gap-2 text-sm font-medium"
            >
              <Shield className="h-4 w-4" />
              Keep me online
            </Button>
            <Button
              variant="outline"
              onClick={onLogout}
              className="w-full h-11 rounded-xl gap-2 text-sm font-medium text-destructive hover:text-destructive hover:bg-destructive/5"
            >
              <LogOut className="h-4 w-4" />
              Logout now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
