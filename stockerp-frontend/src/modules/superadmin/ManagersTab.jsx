import { useState } from "react";
import { DataTable } from "../../components/ui.jsx";
import InvitationsPage from "../../pages/InvitationsPage.jsx";
import { adminService } from "../../services/adminService.js";
import { FormModal, InputField } from "./FormModal.jsx";
import { rows, useData } from "./shared.js";

export default function ManagersTab() {
  const { data, error, run } = useData(adminService.managers);

  const [editing, setEditing] = useState(null);
  const change = (name) => (value) => setEditing((current) => ({ ...current, [name]: value }));
  const save = () => run(() => adminService.updateManager(editing.id, { name: editing.name, phone: editing.phone }), "Manager updated.");

  return (
    <>
      <section className="content-card">
        <div className="card-toolbar"><div><h2>Managers</h2><span>{data?.total ?? 0} accounts</span></div></div>
        {!data ? <p>{error || "Loading…"}</p> : (
          <DataTable
            columns={[["name", "Name"], ["email", "Email"], ["company", "Company"], ["state", "Status", "status"]]}
            rows={rows(data.items, (m) => ({ company: m.companyId?.name || "—", state: m.active ? "Active" : "Inactive" }))}
            rowActions={(manager) => (
              <>
                <button className="text-action" onClick={() => setEditing({ id: manager.id, name: manager.name, phone: manager.phone || "" })}>Edit</button>{" "}
                <button className="text-action" onClick={() => run(() => adminService.setManagerStatus(manager.id, !manager.active), "Account updated.")}>{manager.active ? "Deactivate" : "Activate"}</button>{" "}
                <button className="text-action" onClick={() => run(() => adminService.resetManager(manager.id), "Reset email queued.")}>Reset access</button>
              </>
            )}
          />
        )}
      </section>
      <InvitationsPage embedded />
      <FormModal open={Boolean(editing)} title="Edit manager" submitLabel="Save changes" onClose={() => setEditing(null)} onSubmit={save}>
        <InputField label="Name" value={editing?.name || ""} onChange={change("name")} />
        <InputField label="Phone" type="tel" required={false} value={editing?.phone || ""} onChange={change("phone")} />
      </FormModal>
    </>
  );
}
