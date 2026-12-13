"use client"

import * as React from "react"
import { Menu } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DrawerClose, DrawerTitle } from "@/components/ui/drawer"
import {
  SideDrawer,
  SideDrawerContent,
  SideDrawerHeader,
} from "@/components/patterns/side-drawer"
import { Logo } from "@/components/patterns/logo"

export interface NavRoute {
  path: string
  label: string
}

export interface HeaderProps {
  logoText?: string
  routes: NavRoute[]
  activePath?: string
  className?: string
  /** Extra controls rendered after the nav links, e.g. a theme toggle. Shown on both desktop and inside the mobile menu. */
  actions?: React.ReactNode
}

/**
 * Site-wide nav bar with logo and route links, highlighting the active
 * route via `activePath`. Rendered once per page, typically first.
 */
export function Header({
  logoText = "TRAIL Lab",
  routes,
  activePath = "/",
  className,
  actions,
}: HeaderProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <header
      data-slot="header"
      className={cn(
        "sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur",
        className
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 lg:px-8">
        <a
          href="/"
          className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight text-foreground"
        >
          <Logo className="h-7 text-foreground" />
          {logoText}
        </a>

        <div className="flex items-center gap-3">
          <nav className="hidden items-center gap-1 md:flex">
            {routes.map((route) => (
              <a
                key={route.path}
                href={route.path}
                data-active={route.path === activePath}
                aria-current={route.path === activePath ? "page" : undefined}
                className="rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[active=true]:bg-accent data-[active=true]:text-foreground"
              >
                {route.label}
              </a>
            ))}
          </nav>

          {actions}

          <SideDrawer open={open} onOpenChange={setOpen}>
            <SideDrawerContent>
              <SideDrawerHeader>
                <DrawerTitle>{logoText}</DrawerTitle>
              </SideDrawerHeader>
              <nav className="flex flex-col gap-1 px-4 pb-4">
                {routes.map((route) => (
                  <DrawerClose key={route.path} asChild>
                    <a
                      href={route.path}
                      data-active={route.path === activePath}
                      aria-current={
                        route.path === activePath ? "page" : undefined
                      }
                      className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[active=true]:bg-accent data-[active=true]:text-foreground"
                    >
                      {route.label}
                    </a>
                  </DrawerClose>
                ))}
              </nav>
            </SideDrawerContent>
            <Button
              variant="outline"
              size="icon"
              className="md:hidden"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </Button>
          </SideDrawer>
        </div>
      </div>
    </header>
  )
}
