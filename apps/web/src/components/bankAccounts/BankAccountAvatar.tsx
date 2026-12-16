import { BANK_LOGOS } from "@/constants/banks";
import type { Bank } from "@coin-guard/db";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@coin-guard/ui";

type BankAccountAvatarProps = {
  bank: Bank;
  isDefault?: boolean;
  size?: "default" | "sm" | "lg";
};

export const BankAccountAvatar = ({
  bank,
  isDefault,
  size = "default",
}: BankAccountAvatarProps) => {
  return (
    <Avatar size={size}>
      <AvatarImage alt={bank} src={BANK_LOGOS[bank]} />
      <AvatarFallback className="font-bold text-xs">{bank}</AvatarFallback>
      {isDefault && <AvatarBadge />}
    </Avatar>
  );
};
