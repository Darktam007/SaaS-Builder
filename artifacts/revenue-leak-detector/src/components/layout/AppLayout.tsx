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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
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
  diagnoses: "Diagnoses",
  actions: "Action Plan",
  ads: "Ad Intelligence",
  collections: "Collections",
  impact: "Impact Tracking",
  settings: "Settings",
};

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user } = useUser();
  const { theme, setTheme } = useTheme();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const pageKey = location.split("/")[1] || "dashboard";
  const pageTitle = PAGE_TITLES[pageKey] || "Dashboard";

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="flex flex-col flex-1 gap-1">
      <div className="flex-1 space-y-0.5">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <span
                onClick={onNavigate}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-all duration-150 select-none ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground active:scale-[0.98]"
                }`}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : ""}`} />
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-auto pt-2 border-t border-border space-y-0.5">
        {footerNavItems.map((item) => {
          const isActive =
            location.startsWith(item.href) &&
            (item.href !== "/settings" || location === "/settings");
          return (
            <Link key={item.href} href={item.href}>
              <span
                onClick={onNavigate}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-all duration-150 select-none ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground active:scale-[0.98]"
                }`}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : ""}`} />
                {item.label}
                {item.href === "/settings/integrations" && (
                  <Badge variant="outline" className="ml-auto text-[10px] px-1.5 py-0 h-4">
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

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 flex-col border-r border-border bg-sidebar px-3 py-5">
        <div className="flex items-center gap-2.5 mb-6 px-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-700 flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-sm">R</span>
          </div>
          <div>
            <span className="font-bold text-sm tracking-tight block leading-tight">Revenue Leak</span>
            <span className="text-[10px] text-muted-foreground leading-tight">Detector</span>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-2.5 mb-5 px-2 py-2.5 rounded-lg bg-muted/50">
            <UserButton />
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{user.fullName || user.primaryEmailAddress?.emailAddress?.split("@")[0]}</p>
              <p className="text-[10px] text-muted-foreground truncate">{user.primaryEmailAddress?.emailAddress}</p>
            </div>
          </div>
        )}

        <NavLinks />
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-14 border-b border-border bg-card/80 backdrop-blur-sm flex items-center justify-between px-4 lg:px-6 shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile menu */}
            <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-60 p-0 bg-sidebar">
                <div className="px-3 py-5 flex flex-col h-full">
                  <div className="flex items-center gap-2.5 mb-6 px-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-700 flex items-center justify-center">
                      <span className="text-white font-bold text-sm">R</span>
                    </div>
                    <span className="font-bold text-sm tracking-tight">Revenue Leak Detector</span>
                  </div>
                  <NavLinks onNavigate={() => setIsMobileOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>

            <h1 className="text-base font-semibold tracking-tight">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-1">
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
            <div className="hidden md:block ml-1">
              <UserButton />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-5 lg:p-7">
          {children}
        </main>
      </div>
    </div>
  );
}
