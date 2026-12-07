"use client";

import * as React from "react";
import Link from "next/link";
import {
  BellIcon,
  Building2Icon,
  ChevronDownIcon,
  HelpCircleIcon,
  MenuIcon,
  NetworkIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export interface AppNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface AppShellProps {
  children: React.ReactNode;
  activePath: string;
  navItems?: AppNavItem[];
  companyName?: string;
  companyCategory?: string;
}

const defaultNavItems: AppNavItem[] = [
  { href: "/companies", label: "Empresas", icon: Building2Icon },
  { href: "/employees", label: "Colaboradores", icon: UsersIcon },
  { href: "/org-chart", label: "Organograma", icon: NetworkIcon },
];

function SidebarContent({
  activePath,
  navItems,
  companyName,
  companyCategory,
}: Omit<AppShellProps, "children"> & { navItems: AppNavItem[] }) {
  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="px-5 py-5">
        <BrandMark />
      </div>
      <Separator />
      <div className="p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="h-auto w-full justify-between rounded-xl bg-background px-3 py-2.5 text-left shadow-xs"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Avatar size="sm">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {(companyName ?? "E").slice(0, 1)}
                  </AvatarFallback>
                </Avatar>

                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold">
                    {companyName ?? "Empresa Demo"}
                  </span>

                  <span className="block truncate text-[11px] font-normal text-muted-foreground">
                    {companyCategory ?? "Ambiente principal"}
                  </span>
                </span>
              </span>

              <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Empresas</DropdownMenuLabel>

            <DropdownMenuItem>{companyName ?? "Empresa Demo"}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <nav
        className="flex-1 space-y-1 px-3 py-2"
        aria-label="Navegação principal"
      >
        {navItems.map((item) => {
          const active =
            activePath === item.href || activePath.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                active
                  ? "bg-primary-soft text-primary"
                  : "text-sidebar-foreground hover:bg-muted",
              )}
            >
              <Icon className="size-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function AppShell({
  children,
  activePath,
  navItems = defaultNavItems,
  companyName,
  companyCategory,
}: AppShellProps) {
  return (
    <div className="min-h-dvh bg-background">
      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center bg-primary text-primary-foreground shadow-sm">
        <div className="flex w-full items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-primary-foreground hover:bg-white/10 hover:text-white lg:hidden"
                  aria-label="Abrir menu"
                >
                  <MenuIcon />
                </Button>
              </SheetTrigger>

              <SheetContent side="left" className="w-72 p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Menu principal</SheetTitle>

                  <SheetDescription>
                    Navegue entre as áreas do organograma.
                  </SheetDescription>
                </SheetHeader>

                <SidebarContent
                  activePath={activePath}
                  navItems={navItems}
                  companyName={companyName}
                  companyCategory={companyCategory}
                />
              </SheetContent>
            </Sheet>
            <span className="text-sm font-semibold lg:hidden">Organograma</span>

            <span className="hidden text-sm font-medium text-white/80 lg:inline">
              Gestão de estrutura organizacional
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="text-white/85 hover:bg-white/10 hover:text-white"
              aria-label="Central de ajuda"
            >
              <HelpCircleIcon />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-white/85 hover:bg-white/10 hover:text-white"
              aria-label="Notificações"
            >
              <BellIcon />
            </Button>

            <Avatar size="sm" className="ml-2 ring-2 ring-white/30">
              <AvatarFallback className="bg-primary-soft text-primary">
                MS
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <aside className="fixed inset-y-16 left-0 z-30 hidden w-64 border-r border-sidebar-border lg:block">
        <SidebarContent
          activePath={activePath}
          navItems={navItems}
          companyName={companyName}
          companyCategory={companyCategory}
        />
      </aside>

      <div className="pt-16 lg:pl-64">
        <main className="min-h-[calc(100dvh-4rem)] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
