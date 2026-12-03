export type NotificationType =
  | "MONTHLY_IMPORT_REMINDER"
  | "UNCATEGORIZED_TRANSACTIONS";

export type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
};
