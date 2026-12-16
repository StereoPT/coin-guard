"use client";

import { useDownloadDatabaseExport } from "@/hooks/settings/useDownloadDatabaseExport";
import { Button, Spinner } from "@coin-guard/ui";
import { DatabaseBackup } from "@coin-guard/ui/icons";

export const UserSettings = () => {
  const { download, isPending } = useDownloadDatabaseExport();

  return (
    <div className="flex gap-4">
      <Button disabled={isPending} onClick={download}>
        {isPending ? <Spinner /> : <DatabaseBackup />}
        Export Database
      </Button>
    </div>
  );
};
