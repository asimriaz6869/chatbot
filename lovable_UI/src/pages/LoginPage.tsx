import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Radio, Loader2, AlertCircle, Lock } from "lucide-react";

const LoginPage = () => {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = await login(email.trim(), password, remember);
    if (!result.ok) setError(result.message);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/[0.03] via-transparent to-transparent" />

      <div className="w-full max-w-[380px] animate-fade-in relative">
        <div className="flex flex-col items-center mb-10">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center mb-5 premium-shadow-lg">
            <Radio className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">LoCoNet</h1>
          <p className="text-sm text-muted-foreground mt-1.5">Sign in to your console</p>
        </div>

        <div className="glass-card-elevated p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-destructive/8 border border-destructive/10 text-destructive text-sm animate-scale-in">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">Email address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gmail.com"
                autoComplete="username"
                required
                className="w-full h-10 rounded-lg border bg-background px-3.5 text-sm outline-none ring-ring focus:ring-2 focus:border-primary/30 transition-all placeholder:text-muted-foreground/50"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
                className="w-full h-10 rounded-lg border bg-background px-3.5 text-sm outline-none ring-ring focus:ring-2 focus:border-primary/30 transition-all placeholder:text-muted-foreground/50"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-muted-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-border h-4 w-4"
              />
              Remember me for 30 days
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 rounded-lg bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 premium-btn"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
        </div>

        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-muted-foreground/60">
          <Lock className="h-3 w-3" />
          Internal admin access only · Secured
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
