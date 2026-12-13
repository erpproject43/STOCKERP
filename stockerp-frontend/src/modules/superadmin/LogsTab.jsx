import { DataTable } from "../../components/ui.jsx";
import { adminService } from "../../services/adminService.js";
import { rows, useData } from "./shared.js";

const load = async () => {
  const [activity, errors] = await Promise.all([adminService.activityLogs(), adminService.errorLogs()]);
  return { activity: activity.items, errors: errors.items };
};

export default function LogsTab() {
  const { data, error } = useData(load);
  if (!data) return <p>{error || "Loading…"}</p>;
  return (
    <>
      <section className="content-card">
        <div className="card-toolbar"><div><h2>Activity log</h2></div></div>
        <DataTable
          columns={[["user", "User"], ["action", "Action"], ["createdAt", "Date", "date"]]}
          rows={rows(data.activity, (log) => ({ user: log.actorId?.email, action: `${log.method} ${log.path}` }))}
        />
      </section>
      <section className="content-card">
        <div className="card-toolbar"><div><h2>Technical errors</h2></div></div>
        <DataTable
          columns={[["message", "Error"], ["route", "Route"], ["createdAt", "Date", "date"]]}
          rows={rows(data.errors, (log) => ({ route: `${log.method} ${log.path}` }))}
        />
      </section>
    </>
  );
}
