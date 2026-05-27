import { DashboardShell } from "@/components/layout/DashboardShell";
import { HomeView } from "@/components/home/HomeView";

export default function HomePage() {
  return (
    <DashboardShell
      appHeader={{ breadcrumb: "Home" }}
      mobileSubTitle="Home"
    >
      <HomeView />
    </DashboardShell>
  );
}
