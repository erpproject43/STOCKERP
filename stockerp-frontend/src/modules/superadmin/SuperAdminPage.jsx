import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import CompaniesTab from "./CompaniesTab.jsx";
import LogsTab from "./LogsTab.jsx";
import ManagersTab from "./ManagersTab.jsx";
import OverviewTab from "./OverviewTab.jsx";
import SubscriptionsTab from "./SubscriptionsTab.jsx";
import SupportTab from "./SupportTab.jsx";

const TABS = {
  overview: ["Overview", OverviewTab],
  companies: ["Companies", CompaniesTab],
  managers: ["Managers", ManagersTab],
  subscriptions: ["Subscriptions", SubscriptionsTab],
  support: ["Support", SupportTab],
  logs: ["Logs", LogsTab],
};

export default function SuperAdminPage() {
  const { user } = useAuth();
  const { section } = useParams();
  if (user?.role !== "Admin") return <Navigate to="/app/dashboard" replace />;
  if (!TABS[section]) return <Navigate to="/app/platform/overview" replace />;
  const Tab = TABS[section][1];
  return (
    <div className="module-page">
      <div className="page-heading-row"><div><div className="eyebrow">SUPER ADMIN</div><h1>{TABS[section][0]}</h1></div></div>
      <Tab key={section} />
    </div>
  );
}
