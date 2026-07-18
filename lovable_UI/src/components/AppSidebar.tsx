import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/contexts/SidebarContext";
import {
  LayoutDashboard, FolderKanban, BarChart3,
  CreditCard, ScrollText, Settings,
  LogOut, ChevronLeft, ChevronRight, Radio,
} from "lucide-react";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/projects", icon: FolderKanban, label: "Projects" },
  { to: "/usage", icon: BarChart3, label: "Usage" },
  { to: "/billing", icon: CreditCard, label: "Billing" },
  { to: "/logs", icon: ScrollText, label: "Logs" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export default function AppSidebar() {
  const { logout } = useAuth();
  const { collapsed, toggle } = useSidebar();
  const location = useLocation();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 flex flex-col transition-all duration-200 ${
        collapsed ? "w-[68px]" : "w-[240px]"
      }`}
      style={{ background: "hsl(var(--sidebar-bg))" }}
    >
      {/* Logo */}
      <div className="h-[60px] flex items-center px-5 gap-3" style={{ borderBottom: "1px solid hsl(var(--sidebar-border))" }}>
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
          <Radio className="h-4 w-4 text-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold" style={{ color: "hsl(var(--sidebar-fg-active))" }}>LoCoNet</span>
            <span className="text-2xs" style={{ color: "hsl(var(--sidebar-fg))" }}>Console</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
        <div className={`px-3 py-2 text-2xs font-medium uppercase tracking-wider ${collapsed ? "hidden" : ""}`} style={{ color: "hsl(var(--sidebar-fg))" }}>
          Navigation
        </div>
        {navItems.map((item) => {
          const active = item.to === "/"
            ? location.pathname === "/"
            : location.pathname.startsWith(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`nav-item flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] transition-all duration-150 ${
                active
                  ? "active bg-primary/15 text-primary font-medium"
                  : "hover:bg-[hsl(var(--sidebar-hover))]"
              } ${collapsed ? "justify-center" : ""}`}
              style={{ color: active ? undefined : "hsl(var(--sidebar-fg))" }}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className={`h-[18px] w-[18px] shrink-0 transition-transform duration-150 ${active ? "" : "group-hover:scale-110"}`} />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 space-y-0.5" style={{ borderTop: "1px solid hsl(var(--sidebar-border))" }}>
        <button
          onClick={() => { void logout(); }}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] w-full transition-all duration-150 hover:bg-[hsl(var(--sidebar-hover))] ${collapsed ? "justify-center" : ""}`}
          style={{ color: "hsl(var(--sidebar-fg))" }}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>
        <button
          onClick={toggle}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] w-full transition-all duration-150 hover:bg-[hsl(var(--sidebar-hover))] ${collapsed ? "justify-center" : ""}`}
          style={{ color: "hsl(var(--sidebar-fg))" }}
        >
          {collapsed ? <ChevronRight className="h-[18px] w-[18px]" /> : <ChevronLeft className="h-[18px] w-[18px]" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
