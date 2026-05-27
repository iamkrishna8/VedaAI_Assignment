import { DashboardShell } from "@/components/layout/DashboardShell";
import { CreateWizard } from "@/components/create/CreateWizard";

export default function CreatePage() {
  return (
    <DashboardShell
      appHeader={{ breadcrumb: "Assignment" }}
      mobileSubTitle="Create Assignment"
      mobileBackHref="/assignments"
      showMobileLogo
    >
      <CreateWizard />
    </DashboardShell>
  );
}
