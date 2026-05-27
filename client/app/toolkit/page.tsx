import { DashboardShell } from "@/components/layout/DashboardShell";
import { ToolkitView } from "@/components/toolkit/ToolkitView";

export default function ToolkitPage() {
  return (
    <DashboardShell
      appHeader={{ breadcrumb: "AI Teacher's Toolkit" }}
      mobileSubTitle="AI Toolkit"
      mobileBackHref="/"
    >
      <ToolkitView />
    </DashboardShell>
  );
}
