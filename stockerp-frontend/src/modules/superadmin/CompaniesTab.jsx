import { useState } from "react";
import { Button, DataTable, Modal, StatusBadge } from "../../components/ui.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { adminService } from "../../services/adminService.js";
import { rows, useData } from "./shared.js";

export default function CompaniesTab() {
  const { data, error, run } = useData(adminService.companies);
  const [detail, setDetail] = useState(null);
  const { notify } = useToast();
  const open = (id) => adminService.company(id).then(setDetail).catch((err) => notify(err.message, "error"));

  const toggle = async (company) => {
    const status = company.status === "active" ? "suspended" : "active";
    if (status === "suspended" && !window.confirm(`Suspend ${company.name}? Its users will lose access.`)) return;
    if (await run(() => adminService.setCompanyStatus(company.id, status), "Company status updated.")) setDetail(null);
  };

  if (!data) return <p>{error || "Loading…"}</p>;
  return (
    <>
      <section className="content-card">
        <div className="card-toolbar"><div><h2>Companies</h2><span>{data.total} registered</span></div></div>
        <DataTable
          columns={[["name", "Company"], ["phone", "Phone"], ["createdAt", "Created", "date"], ["state", "Status", "status"]]}
          rows={rows(data.items, (c) => ({ state: c.status === "active" ? "Active" : "Suspended" }))}
          rowActions={(company) => (
            <>
              <button className="text-action" onClick={() => open(company.id)}>Details</button>{" "}
              <button className="text-action" onClick={() => toggle(company)}>{company.status === "active" ? "Suspend" : "Reactivate"}</button>
            </>
          )}
        />
      </section>
      <Modal open={Boolean(detail)} title={detail?.company.name || ""} description="Company details" onClose={() => setDetail(null)}
        footer={<Button variant="secondary" onClick={() => setDetail(null)}>Close</Button>}>
        {detail && (
          <div>
            <StatusBadge value={detail.company.status === "active" ? "Active" : "Suspended"} />
            <p><strong>Created:</strong> {new Date(detail.company.createdAt).toLocaleDateString()}</p>
            <p><strong>Tax ID:</strong> {detail.company.taxId || "—"}</p>
            <p><strong>Address:</strong> {detail.company.address || "—"}</p>
            <p><strong>Phone:</strong> {detail.company.phone || "—"}</p>
            <p><strong>Users:</strong> {detail.userCount}</p>
            <p><strong>Managers:</strong> {detail.managers.map((m) => `${m.name} (${m.email})`).join(", ") || "—"}</p>
            <p><strong>Plan:</strong> {detail.subscription?.planId?.name || "No subscription"}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
