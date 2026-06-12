import ProfilePage from "@/pages/dashboard/ProfilePage";
import type { UserRole } from "@/types/auth";

interface UnifiedProfileLayoutProps {
  roleOverride?: UserRole;
}

const UnifiedProfileLayout = (_props: UnifiedProfileLayoutProps) => {
  return <ProfilePage />;
};

export default UnifiedProfileLayout;
