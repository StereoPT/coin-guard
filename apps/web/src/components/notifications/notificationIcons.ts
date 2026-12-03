import type { NotificationType } from "@/types/notifications";
import type { LucideIcon } from "@coin-guard/ui/icons";
import { CalendarClock, Tags } from "@coin-guard/ui/icons";

type NotificationPropType = { icon: LucideIcon; className: string };

export const NOTIFICATION_ICONS: Record<
  NotificationType,
  NotificationPropType
> = {
  MONTHLY_IMPORT_REMINDER: {
    icon: CalendarClock,
    className: "bg-amber-100 text-amber-700",
  },
  UNCATEGORIZED_TRANSACTIONS: {
    icon: Tags,
    className: "bg-sky-100 text-sky-700",
  },
};
