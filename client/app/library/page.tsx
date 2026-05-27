import { DashboardShell } from "@/components/layout/DashboardShell";
import { LibraryView } from "@/components/library/LibraryView";

export default function LibraryPage() {
  return (
    <DashboardShell
      appHeader={{ breadcrumb: "My Library" }}
      mobileSubTitle="My Library"
      mobileBackHref="/"
    >
      <LibraryView />
    </DashboardShell>
  );
}
