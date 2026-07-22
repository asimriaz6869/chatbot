import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { AdminAvatar } from "@/components/AdminAvatar";
import {
  Search, Bell, CircleDot, Command, User, Settings, BellRing,
  Lock, Timer, LogOut, ChevronDown, LayoutDashboard, FolderKanban,
  BarChart3, CreditCard, ScrollText, Menu, X,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/projects", icon: FolderKanban, label: "Projects" },
  { to: "/usage", icon: BarChart3, label: "Usage" },
  { to: "/logs", icon: ScrollText, label: "Logs" },
];

export default function Topbar() {
  const { admin, logout, lockScreen, lockScreenPreferences } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (to: string) =>
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  return (
    <>
      <header className="h-14 border-b bg-card/80 backdrop-blur-sm flex items-center justify-between px-4 lg:px-6 shrink-0 sticky top-0 z-30">
        {/* Left: Logo + Nav */}
        <div className="flex items-center gap-5">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-[11px] font-bold text-primary-foreground">LC</span>
            </div>
            <span className="text-sm font-semibold hidden sm:inline">LoCoNet</span>
          </NavLink>

          {/* Desktop nav */}
          {!isMobile && (
            <nav className="flex items-center gap-0.5">
              {navItems.map((item) => {
                const active = isActive(item.to);
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    }`}
                  >
                    <item.icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 lg:gap-3">
          {/* Search (desktop) */}
          {!isMobile && (
            <div className="flex items-center gap-2 bg-secondary/60 hover:bg-secondary rounded-lg px-3 h-8 w-56 lg:w-64 transition-colors cursor-pointer border border-transparent hover:border-border">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                placeholder="Search..."
                className="bg-transparent text-xs outline-none w-full placeholder:text-muted-foreground/70"
              />
              <kbd className="text-[10px] bg-background border rounded px-1.5 py-0.5 font-mono flex items-center gap-0.5 text-muted-foreground/50">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </div>
          )}

          {/* Status */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-success/8 border border-success/10">
            <CircleDot className="h-3 w-3 text-success" />
            <span className="text-[11px] font-medium text-success">Operational</span>
          </div>

          {/* Notifications */}
          <button
            onClick={() => navigate("/notifications")}
            className="relative h-8 w-8 rounded-lg flex items-center justify-center hover:bg-secondary transition-colors"
          >
            <Bell className="h-4 w-4 text-muted-foreground" />
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-destructive ring-2 ring-card" />
          </button>

          <div className="h-5 w-px bg-border hidden sm:block" />

          {/* Profile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 hover:bg-secondary rounded-lg px-1.5 py-1 transition-all duration-150 outline-none active:scale-[0.97]">
                <AdminAvatar
                  name={admin?.name}
                  avatarUrl={admin?.avatar_url}
                  className="h-7 w-7 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-xs font-semibold border border-primary/10"
                />
                <ChevronDown className="h-3 w-3 text-muted-foreground hidden sm:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-[240px] p-0 rounded-xl shadow-xl border bg-popover overflow-hidden">
              <div className="p-3 bg-gradient-to-b from-secondary/40 to-transparent">
                <div className="flex items-center gap-2.5">
                  <AdminAvatar
                    name={admin?.name}
                    avatarUrl={admin?.avatar_url}
                    className="h-9 w-9 rounded-full bg-gradient-to-br from-primary/25 to-primary/5 text-sm font-bold border-2 border-primary/10"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{admin?.name || "Admin"}</div>
                    <div className="text-[11px] text-muted-foreground">Administrator</div>
                  </div>
                </div>
              </div>
              <div className="p-1">
                <DropdownMenuItem onClick={() => navigate("/admin-settings?tab=general")} className="rounded-lg px-3 py-2 cursor-pointer gap-2.5 text-[13px] focus:bg-secondary">
                  <Settings className="h-3.5 w-3.5 text-muted-foreground" /> Settings
                </DropdownMenuItem>
              </div>
              <DropdownMenuSeparator className="my-0 mx-2" />
              <div className="p-1">
                <DropdownMenuItem
                  disabled={!lockScreenPreferences.enabled}
                  onClick={() => lockScreen()}
                  className="rounded-lg px-3 py-2 cursor-pointer gap-2.5 text-[13px] focus:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" /> Lock Screen
                </DropdownMenuItem>
              </div>
              <DropdownMenuSeparator className="my-0 mx-2" />
              <div className="p-1">
                <DropdownMenuItem onClick={() => { void logout(); }} className="rounded-lg px-3 py-2 cursor-pointer gap-2.5 text-[13px] text-destructive focus:text-destructive focus:bg-destructive/5">
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile menu toggle */}
          {isMobile && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-secondary transition-colors"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          )}
        </div>
      </header>

      {/* Mobile nav dropdown */}
      {isMobile && mobileMenuOpen && (
        <div className="fixed inset-x-0 top-14 z-20 bg-card border-b shadow-lg p-2 animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2 bg-secondary/60 rounded-lg px-3 h-9 mb-2">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input placeholder="Search..." className="bg-transparent text-sm outline-none w-full placeholder:text-muted-foreground/70" />
          </div>
          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all ${
                    active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
}
