import { DashboardShell } from "@/components/layout/DashboardShell";
import { AssignmentsList } from "@/components/assignments/AssignmentsList";

export default function AssignmentsPage() {
  return (
    <DashboardShell
      appHeader={{ breadcrumb: "Assignments" }}
      mobileSubTitle="Assignments"
      showMobileFAB
    >
      <AssignmentsList />
    </DashboardShell>
  );
}
