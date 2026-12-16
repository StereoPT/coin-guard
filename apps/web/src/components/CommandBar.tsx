"use client";

import { groupRoutes, settingsRoute } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { useDownloadDatabaseExport } from "@/hooks/settings/useDownloadDatabaseExport";
import {
  Button,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  Kbd,
} from "@coin-guard/ui";
import { DatabaseBackup, FileUpIcon, SearchIcon } from "@coin-guard/ui/icons";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export const CommandBar = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { download } = useDownloadDatabaseExport();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const run = useCallback((action: () => void) => {
    setOpen(false);
    action();
  }, []);

  const navigate = (url: string) => run(() => router.push(url));

  const navigationGroups = [
    ...groupRoutes,
    { key: "settings", label: "Settings", items: [settingsRoute] },
  ];

  return (
    <>
      <Button
        aria-label="Open command bar"
        className="w-56 justify-start text-muted-foreground"
        onClick={() => setOpen(true)}
        variant="outline"
      >
        <SearchIcon />
        Search...
        <Kbd className="ml-auto">⌘K</Kbd>
      </Button>
      <CommandDialog className="sm:max-w-xl" onOpenChange={setOpen} open={open}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Actions">
            <CommandItem
              onSelect={() => navigate(ROUTES.importTransactions)}
              value="Import transactions"
            >
              <FileUpIcon />
              Import transactions
            </CommandItem>
            <CommandItem onSelect={() => run(download)} value="Export database">
              <DatabaseBackup />
              Export database
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          {navigationGroups.map(({ key, label, items }) => (
            <CommandGroup heading={label ?? "Navigation"} key={key}>
              {items.map(({ icon: Icon, title, url }) => (
                <CommandItem
                  key={url}
                  onSelect={() => navigate(url)}
                  value={`Go to ${title}`}
                >
                  <Icon />
                  {title}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
};
