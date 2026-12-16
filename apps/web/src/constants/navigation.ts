import { ROUTES } from "@/constants/routes";
import {
  ChartPieIcon,
  Cog,
  LandmarkIcon,
  LayoutDashboard,
  type LucideIcon,
  ScrollTextIcon,
  Table2Icon,
  TagIcon,
  TagsIcon,
  TextInitialIcon,
} from "@coin-guard/ui/icons";

export type Route = {
  icon: LucideIcon;
  title: string;
  url: string;
};

export type GroupedRoute = {
  key: string;
  label?: string;
  items: Route[];
};

export const groupRoutes: GroupedRoute[] = [
  {
    key: "dashboard",
    items: [{ icon: LayoutDashboard, title: "Dashboard", url: ROUTES.home }],
  },
  {
    key: "mainMenu",
    label: "Main Menu",
    items: [
      { icon: Table2Icon, title: "Transactions", url: ROUTES.transactions },
      { icon: TagIcon, title: "Categories", url: ROUTES.categories },
      { icon: LandmarkIcon, title: "Bank Accounts", url: ROUTES.bankAccounts },
    ],
  },
  {
    key: "analytics",
    label: "Analytics",
    items: [{ icon: ChartPieIcon, title: "Analytics", url: ROUTES.analytics }],
  },
  {
    key: "ETL",
    label: "ETL",
    items: [
      {
        icon: TagsIcon,
        title: "Lookup Categories",
        url: ROUTES.etl.categories,
      },
      {
        icon: TextInitialIcon,
        title: "Lookup Descriptions",
        url: ROUTES.etl.descriptions,
      },
      { icon: ScrollTextIcon, title: "Lookup Logs", url: ROUTES.etl.logs },
    ],
  },
];

export const settingsRoute: Route = {
  icon: Cog,
  title: "Settings",
  url: ROUTES.settings,
};
