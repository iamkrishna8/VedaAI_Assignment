import { DashboardShell } from "@/components/layout/DashboardShell";
import { GroupsView } from "@/components/groups/GroupsView";

export default function GroupsPage() {
  return (
    <DashboardShell
      appHeader={{ breadcrumb: "My Groups" }}
      mobileSubTitle="My Groups"
      mobileBackHref="/"
    >
      <GroupsView />
    </DashboardShell>
  );
}
