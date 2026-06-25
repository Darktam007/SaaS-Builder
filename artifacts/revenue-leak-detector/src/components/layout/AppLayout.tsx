import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useUser, UserButton } from "@clerk/react";
import { useTheme } from "next-themes";
import {
  LayoutDashboard,
  AlertTriangle,
  Activity,
  CheckSquare,
  Zap,
  Bookmark,
  TrendingUp,
  Plug,
  Settings,
  Bell,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/leaks", label: "Revenue Leaks", icon: AlertTriangle },
  { href: "/diagnoses", label: "Diagnoses", icon: Activity },
  { href: "/actions", label: "Action Plan", icon: CheckSquare },
  { href: "/ads", label: "Ad Intelligence", icon: Zap },
  { href: "/collections", label: "Collections", icon: Bookmark },
  { href: "/impact", label: "Impact Tracking", icon: TrendingUp },
];

const footerNavItems = [
  { href: "/settings/integrations", label: "Integrations", icon: Plug },
  { href: "/settings", label: "Settings", icon: Settings },
];

const PAGE_TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  leaks: "Revenue Leaks",
  diagnoses: "AI Diagnoses",
  actions: "Action Plan",
  ads: "Ad Intelligence",
  collections: "Collections",
  impact: "Impact Tracking",
  settings: "Settings",
};

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const [location] = useLocation();

  return (
    <div className="flex flex-col flex-1 gap-0.5 overflow-y-auto">
      <div className="flex-1 space-y-0.5">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/dashboard" && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}>
              <span
                onClick={onNavigate}
                className={[
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer select-none",
                  "transition-all duration-150 active:scale-[0.98]",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                ].join(" ")}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : ""}`} />
                <span className="truncate">{item.label}</span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-auto pt-2 border-t border-border space-y-0.5">
        {footerNavItems.map((item) => {
          const isActive =
            item.href === "/settings/integrations"
              ? location.startsWith("/settings/integrations")
              : location === "/settings";
          return (
            <Link key={item.href} href={item.href}>
              <span
                onClick={onNavigate}
                className={[
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer select-none",
                  "transition-all duration-150 active:scale-[0.98]",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                ].join(" ")}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : ""}`} />
                <span className="truncate">{item.label}</span>
                {item.href === "/settings/integrations" && (
                  <Badge variant="outline" className="ml-auto text-[10px] px-1.5 py-0 h-4 shrink-0">
                    9
                  </Badge>
                )}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user } = useUser();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pageKey = location.split("/")[1] || "dashboard";
  const pageTitle = PAGE_TITLES[pageKey] || "Dashboard";

  return (
    <div className="min-h-screen bg-background flex overflow-hidden">
      {/* ── Desktop Sidebar ── */}
      <aside className="hidden md:flex w-[220px] lg:w-[240px] flex-col border-r border-border bg-sidebar px-3 py-5 shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-5 px-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-700 flex items-center justify-center shadow-sm shrink-0">
            <span className="text-white font-bold text-sm">R</span>
          </div>
          <div className="min-w-0">
            <span className="font-bold text-sm tracking-tight block leading-tight truncate">Revenue Leak</span>
            <span className="text-[10px] text-muted-foreground leading-tight">Detector</span>
          </div>
        </div>

        {/* User card */}
        {user && (
          <div className="flex items-center gap-2.5 mb-4 px-2 py-2 rounded-lg bg-muted/50 border border-border/50">
            <UserButton />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold truncate leading-tight">
                {user.fullName || user.primaryEmailAddress?.emailAddress?.split("@")[0]}
              </p>
              <p className="text-[10px] text-muted-foreground truncate leading-tight">
                {user.primaryEmailAddress?.emailAddress}
              </p>
            </div>
          </div>
        )}

        <NavLinks />
      </aside>

      {/* ── Mobile Drawer overlay ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Mobile Drawer panel ── */}
      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 w-[260px] bg-sidebar border-r border-border flex flex-col px-3 py-5",
          "transition-transform duration-200 ease-out md:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        {/* Close + Logo row */}
        <div className="flex items-center justify-between mb-5 px-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-700 flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-sm">R</span>
            </div>
            <div className="min-w-0">
              <span className="font-bold text-sm tracking-tight block leading-tight">Revenue Leak</span>
              <span className="text-[10px] text-muted-foreground">Detector</span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setMobileOpen(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* User card */}
        {user && (
          <div className="flex items-center gap-2.5 mb-4 px-2 py-2 rounded-lg bg-muted/50 border border-border/50">
            <UserButton />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold truncate">
                {user.fullName || user.primaryEmailAddress?.emailAddress?.split("@")[0]}
              </p>
              <p className="text-[10px] text-muted-foreground truncate">
                {user.primaryEmailAddress?.emailAddress}
              </p>
            </div>
          </div>
        )}

        <NavLinks onNavigate={() => setMobileOpen(false)} />
      </aside>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-14 border-b border-border bg-card/80 backdrop-blur-sm flex items-center justify-between px-4 shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0 md:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <h1 className="text-sm sm:text-base font-semibold tracking-tight truncate">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title="Toggle theme"
            >
              <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute w-4 h-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 relative" title="Notifications">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border-2 border-card" />
            </Button>
            <div className="hidden sm:block ml-1">
              <UserButton />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="p-4 sm:p-5 lg:p-7 max-w-[1400px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
