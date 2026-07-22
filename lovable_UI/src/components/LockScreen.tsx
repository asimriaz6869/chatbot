import { useState } from "react";
import { Lock, Fingerprint } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { AdminAvatar } from "@/components/AdminAvatar";

export default function LockScreen() {
  const { admin, unlockScreen, lockScreenPreferences } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const requirePassword = lockScreenPreferences.require_password;

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (requirePassword && !password) return;
    setLoading(true);
    setError(false);
    const success = await unlockScreen(requirePassword ? password : undefined);
    if (!success) {
      setError(true);
      setShake(true);
      setPassword("");
      setTimeout(() => setShake(false), 500);
    }
    setLoading(false);
  };

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const dateStr = now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-2xl animate-in fade-in duration-500">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.02] via-transparent to-primary/[0.02]" />

      <div className="relative text-center mb-10 animate-in slide-in-from-bottom-4 duration-700">
        <div className="text-6xl font-light tracking-tight tabular-nums">{timeStr}</div>
        <div className="text-sm text-muted-foreground mt-2 font-medium">{dateStr}</div>
      </div>

      <div className={`relative w-full max-w-sm mx-4 animate-in zoom-in-95 duration-500 ${shake ? "animate-shake" : ""}`}>
        <div className="bg-card/90 backdrop-blur-sm border rounded-2xl shadow-2xl p-8 text-center">
          <AdminAvatar
            name={admin?.name}
            avatarUrl={admin?.avatar_url}
            className="mx-auto h-20 w-20 rounded-full bg-gradient-to-br from-primary/25 via-primary/10 to-primary/5 text-2xl font-bold border-2 border-primary/15 shadow-lg shadow-primary/5 mb-4"
          />

          <h2 className="text-lg font-semibold">{admin?.name || "Admin"}</h2>
          <p className="text-xs text-muted-foreground mb-6 flex items-center justify-center gap-1.5">
            <Lock className="h-3 w-3" />
            Screen locked
          </p>

          <form onSubmit={handleUnlock} className="space-y-4">
            {requirePassword && (
              <div className="relative">
                <Fingerprint className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(false); }}
                  placeholder="Enter password to unlock"
                  className={`w-full h-12 pl-11 pr-4 rounded-xl border bg-secondary/40 text-sm outline-none transition-all duration-200 focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    error ? "border-destructive ring-2 ring-destructive/20" : "border-border"
                  }`}
                  autoFocus
                />
              </div>
            )}
            {error && (
              <p className="text-xs text-destructive animate-in fade-in slide-in-from-top-1 duration-200">
                Incorrect password. Please try again.
              </p>
            )}
            <button
              type="submit"
              disabled={loading || (requirePassword && !password)}
              className="w-full h-12 rounded-xl bg-primary text-primary-foreground text-sm font-medium transition-all duration-200 hover:bg-primary/90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                  Unlocking...
                </span>
              ) : (
                "Unlock"
              )}
            </button>
          </form>
        </div>
      </div>

      <p className="relative text-[11px] text-muted-foreground/50 mt-8">
        {requirePassword
          ? "Press Enter to unlock · Re-verify with your account password"
          : "Press Unlock to continue"}
      </p>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
          20%, 40%, 60%, 80% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.5s ease-in-out; }
      `}</style>
    </div>
  );
}
