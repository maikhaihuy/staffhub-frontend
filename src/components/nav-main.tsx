"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { RouteConfig } from "@/constants/routes"
import { findRouteByPrefix } from "@/lib/utils/routeHelpers"

export function NavMain({
  title,
  items,
}: {
  title?: string,
  items: RouteConfig[]
}) {
  const pathname = usePathname() ?? ""
  const active = findRouteByPrefix(pathname)
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarGroup>
      {title && <SidebarGroupLabel>{title}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.name}>
              {/* The whole row is the link; client-side navigation, and the
                  phone sheet closes on choice (issue #36). */}
              <SidebarMenuButton asChild tooltip={item.name} isActive={active?.path === item.path}>
                <Link href={item.path} className="font-medium" onClick={() => setOpenMobile(false)}>
                  {item.icon && <item.icon />}
                  <span>{item.name}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
