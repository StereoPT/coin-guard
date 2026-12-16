"use client";

import { groupRoutes, settingsRoute } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@coin-guard/ui";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const isActive = (routeUrl: string, currentPath: string) => {
  if (routeUrl === "/") {
    return currentPath === "/";
  }

  return currentPath === routeUrl || currentPath.startsWith(`${routeUrl}/`);
};

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <ShadcnSidebar collapsible="icon" variant="sidebar">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link href={ROUTES.home} />} size="lg">
              <div className="flex aspect-square size-8 items-center justify-center">
                <Image
                  alt="CoinGuard mascot"
                  className="size-full object-contain"
                  height={540}
                  priority
                  src="/CoinGuard-small.png"
                  width={512}
                />
              </div>
              <div className="flex flex-col gap-0.5 leading-none">
                <span className="font-semibold">CoinGuard</span>
                <span>v{process.env.NEXT_PUBLIC_APP_VERSION}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {groupRoutes.map(({ key, label, items }) => {
          return (
            <SidebarGroup key={key}>
              {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
              <SidebarMenu className="gap-2">
                {items.map(({ icon, title, url }) => {
                  const Icon = icon;

                  return (
                    <SidebarMenuItem key={title}>
                      <SidebarMenuButton
                        isActive={isActive(url, pathname)}
                        render={<Link href={url} />}
                        tooltip={title}
                      >
                        <Icon />
                        {title}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroup>
          );
        })}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu className="gap-2">
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={isActive(settingsRoute.url, pathname)}
              render={<Link href={settingsRoute.url} />}
              tooltip={settingsRoute.title}
            >
              <settingsRoute.icon /> {settingsRoute.title}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </ShadcnSidebar>
  );
};
