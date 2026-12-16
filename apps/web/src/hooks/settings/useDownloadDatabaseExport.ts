import { useExportDatabase } from "@/hooks/settings/useExportDatabase";

export const useDownloadDatabaseExport = () => {
  const { mutateAsync, isPending } = useExportDatabase();

  const download = async () => {
    try {
      const { downloadToken, filename } = await mutateAsync();

      const link = document.createElement("a");

      link.href = `/api/export-database?token=${downloadToken}`;
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // Error toast is already shown by useExportDatabase's onError.
    }
  };

  return { download, isPending };
};
