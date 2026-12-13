import { Building2, CreditCard, LifeBuoy, Users } from "lucide-react";
import { StatCard } from "../../components/ui.jsx";
import { adminService } from "../../services/adminService.js";
import { formatTnd } from "../../utils/format.js";
import { tnd, useData } from "./shared.js";

export default function OverviewTab() {
  const { data, error } = useData(adminService.stats);
  if (!data) return <p>{error || "Loading…"}</p>;
  return (
    <div className="stat-grid">
      <StatCard label="Companies" value={data.companies.total} change={`${data.companies.suspended} suspended`} icon={Building2} tone="blue" />
      <StatCard label="Users" value={data.users.total} change={`${data.users.active} active`} icon={Users} tone="teal" />
      <StatCard label="Active subscriptions" value={data.subscriptions.active} change={`${data.subscriptions.expired} expired`} icon={CreditCard} tone="navy" />
      <StatCard label="Revenue" value={formatTnd(tnd(data.revenueMillis))} change="Recorded payments" icon={CreditCard} tone="teal" />
      <StatCard label="Open support requests" value={data.openTickets} change="To handle" icon={LifeBuoy} tone="blue" />
    </div>
  );
}
