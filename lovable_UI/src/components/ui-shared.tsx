import { ReactNode } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "up" | "down" | "neutral";
  icon: ReactNode;
}

export function KPICard({ title, value, change, changeType = "neutral", icon }: KPICardProps) {
  return (
    <div className="glass-card-interactive p-6 animate-fade-in group hover:scale-[1.01]">
      <div className="flex items-center justify-between mb-5">
        <span className="text-[13px] text-muted-foreground font-medium">{title}</span>
        <div className="h-10 w-10 rounded-xl bg-primary/[0.07] flex items-center justify-center text-primary group-hover:bg-primary/[0.12] group-hover:scale-110 transition-all duration-200">
          {icon}
        </div>
      </div>
      <div className="stat-value">{value}</div>
      {change && (
        <div className={`flex items-center gap-1.5 mt-3 ${
          changeType === "up" ? "text-success" : changeType === "down" ? "text-destructive" : "text-muted-foreground"
        }`}>
          {changeType === "up" && <TrendingUp className="h-3.5 w-3.5" />}
          {changeType === "down" && <TrendingDown className="h-3.5 w-3.5" />}
          <span className="text-xs font-medium">{change}</span>
        </div>
      )}
    </div>
  );
}

interface StatusBadgeProps {
  status: string;
  variant?: "default" | "success" | "warning" | "danger" | "muted";
  dot?: boolean;
}

export function StatusBadge({ status, variant = "default", dot = true }: StatusBadgeProps) {
  const colors = {
    default: "bg-primary/8 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    danger: "bg-destructive/10 text-destructive",
    muted: "bg-secondary text-muted-foreground",
  };

  const dotColors = {
    default: "bg-primary",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-destructive",
    muted: "bg-muted-foreground",
  };

  return (
    <span className={`badge-interactive inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wide uppercase ${colors[variant]}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColors[variant]}`} />}
      {status}
    </span>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex items-end justify-between mb-8">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground mt-1.5 font-medium">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}

export function EmptyState({ title, description, icon }: { title: string; description: string; icon: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in">
      <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center text-muted-foreground mb-6">
        {icon}
      </div>
      <h3 className="font-bold text-lg mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">{description}</p>
    </div>
  );
}

export function LoadingSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-16 rounded-2xl animate-pulse"
          style={{
            animationDelay: `${i * 100}ms`,
            background: `linear-gradient(90deg, hsl(var(--secondary)) 25%, hsl(var(--muted)) 50%, hsl(var(--secondary)) 75%)`,
            backgroundSize: "200% 100%",
          }}
        />
      ))}
    </div>
  );
}

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 mb-6 flex-wrap">
      {children}
    </div>
  );
}

export function FilterButton({ active, children, onClick }: { active?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition-all duration-150 ${
        active
          ? "bg-foreground text-background shadow-sm"
          : "text-muted-foreground hover:text-foreground hover:bg-card hover:shadow-card border border-transparent hover:border-border"
      }`}
    >
      {children}
    </button>
  );
}

export function PremiumButton({
  children,
  variant = "default",
  size = "sm",
  onClick,
  className = "",
  icon,
}: {
  children: ReactNode;
  variant?: "default" | "primary" | "danger" | "warning" | "ghost";
  size?: "sm" | "md";
  onClick?: () => void;
  className?: string;
  icon?: ReactNode;
}) {
  const variants = {
    default: "bg-card text-foreground hover:bg-secondary border border-border shadow-card hover:shadow-card-hover",
    primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow-glow",
    danger: "bg-destructive/8 text-destructive hover:bg-destructive/15 border border-destructive/10",
    warning: "bg-warning/8 text-warning hover:bg-warning/15 border border-warning/10",
    ghost: "text-muted-foreground hover:text-foreground hover:bg-secondary",
  };

  const sizes = {
    sm: "h-9 px-3.5 text-[13px]",
    md: "h-10 px-4.5 text-sm",
  };

  return (
    <button
      onClick={onClick}
      className={`premium-btn ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}

export function TabBar({ tabs, active, onChange }: { tabs: { key: string; label: string; count?: number }[]; active: string; onChange: (key: string) => void }) {
  return (
    <div className="flex gap-1 p-1 mb-6 bg-secondary/60 rounded-2xl w-fit">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`px-4 py-2.5 text-[13px] font-semibold transition-all duration-200 rounded-xl relative ${
            active === t.key
              ? "bg-card text-foreground shadow-card"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {t.label}
          {t.count !== undefined && (
            <span className={`ml-2 text-[11px] px-1.5 py-0.5 rounded-md font-bold ${
              active === t.key ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
            }`}>
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function SectionCard({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="px-6 py-4 border-b flex items-center justify-between">
        <h2 className="text-sm font-bold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}
