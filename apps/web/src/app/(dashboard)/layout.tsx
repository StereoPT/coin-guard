import { CommandBar } from "@/components/CommandBar";
import { NotificationsMenu } from "@/components/notifications/NotificationsMenu";
import { Sidebar } from "@/components/Sidebar";
import { Separator, SidebarTrigger } from "@coin-guard/ui";
import type { ReactNode } from "react";

type DashboardLayoutProps = {
  breadcrumb: ReactNode;
  children: ReactNode;
};

const DashboardLayout = ({ children, breadcrumb }: DashboardLayoutProps) => {
  return (
    <div className="flex h-screen w-full">
      <Sidebar />
      <div className="flex flex-col flex-1 min-h-screen">
        <header className="flex items-center justify-between pl-2 pr-6 py-4 h-12.5">
          <div className="flex items-center gap-8">
            <SidebarTrigger />
            {breadcrumb}
          </div>
          <div className="flex items-center gap-2">
            <CommandBar />
            <NotificationsMenu />
          </div>
        </header>
        <Separator />
        <div className="overflow-auto">
          <div className="flex-1 container py-8">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
