import { AuthGuard } from "@/components/auth/AuthGuard";
import { Sidebar } from "./Sidebar";
import {
  MobileBottomNav,
  MobileFAB,
  MobileHeader,
  MobileSubHeader,
} from "./MobileNav";
import { AppHeader } from "./AppHeader";

interface DashboardShellProps {
  children: React.ReactNode;
  appHeader?: {
    backHref?: string;
    breadcrumb?: string;
    actionLabel?: string;
    actionHref?: string;
    showSparkle?: boolean;
  };
  mobileSubTitle?: string;
  mobileBackHref?: string;
  mobileShowExport?: boolean;
  onMobileExport?: () => void;
  hideAppHeader?: boolean;
  showMobileLogo?: boolean;
  showMobileFAB?: boolean;
}

export function DashboardShell({
  children,
  appHeader,
  mobileSubTitle,
  mobileBackHref,
  mobileShowExport,
  onMobileExport,
  hideAppHeader = false,
  showMobileLogo = true,
  showMobileFAB = false,
}: DashboardShellProps) {
  return (
    <AuthGuard>
    <div className="min-h-screen bg-[var(--background)] lg:pl-[var(--sidebar-width)]">
      <Sidebar />
      <div className="main-glass flex min-h-screen flex-col">
        {showMobileLogo && <MobileHeader />}
        {mobileSubTitle && (
          <MobileSubHeader
            title={mobileSubTitle}
            backHref={mobileBackHref}
            showExport={mobileShowExport}
            onExport={onMobileExport}
          />
        )}
        {!hideAppHeader && (
          <AppHeader
            backHref={appHeader?.backHref}
            breadcrumb={appHeader?.breadcrumb}
            actionLabel={appHeader?.actionLabel}
            actionHref={appHeader?.actionHref}
            showSparkle={appHeader?.showSparkle}
          />
        )}
        <main className="flex-1 pb-24 lg:pb-8">{children}</main>
        {showMobileFAB && <MobileFAB />}
        <MobileBottomNav />
      </div>
    </div>
    </AuthGuard>
  );
}
