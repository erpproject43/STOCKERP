import { useState } from "react";
import { Plus } from "lucide-react";
import { Button, DataTable } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { FormModal, InputField, SelectField } from "../modules/superadmin/FormModal.jsx";
import { rows, useData } from "../modules/superadmin/shared.js";
import { authService } from "../services/authservice.js";

const ROLE_LABELS = {
  Warehouse: "Warehouse Staff",
  Sales: "Sales Agent",
  Purchase: "Purchase Agent",
  Accountant: "Accountant",
  Manager: "Manager",
};
const EMPLOYEE_ROLES = ["Warehouse", "Sales", "Purchase", "Accountant"];
const STATUS_LABELS = { pending: "Pending", accepted: "Accepted", expired: "Expired", cancelled: "Cancelled" };

function InvitationsList({ isAdmin }) {
  const { data, error, run } = useData(authService.listInvitations);
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const title = isAdmin ? "Invite a manager" : "Invite an employee";

  const close = () => { setOpen(false); setEmail(""); setRole(""); };
  const send = () => run(() => authService.invite(isAdmin ? { email } : { email, role }), "Invitation created.");
  const cancel = (item) => {
    if (!window.confirm(`Cancel the invitation for ${item.email}?`)) return;
    run(() => authService.revokeInvitation(item.id), "Invitation cancelled.");
  };
  const items = (data ?? []).filter((i) => !status || i.status === status);

  return (
    <section className="content-card">
      <div className="card-toolbar">
        <div><h2>Invitations</h2><span>{items.length} records</span></div>
        <div className="toolbar-controls">
          <label className="filter-select">
            <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <Button onClick={() => setOpen(true)}><Plus size={16} />{title}</Button>
        </div>
      </div>
      {!data ? <p>{error || "Loading…"}</p> : (
        <DataTable
          columns={[["email", "Email"], ["roleLabel", "Role"], ["expiresAt", "Expires", "date"], ["state", "Status", "status"]]}
          rows={rows(items, (i) => ({ roleLabel: ROLE_LABELS[i.role] ?? i.role, state: STATUS_LABELS[i.status] ?? i.status }))}
          rowActions={(item) => ["pending", "expired"].includes(item.status) && (
            <>
              <button className="text-action" onClick={() => run(() => authService.resendInvitation(item.id), "Invitation sent again.")}>Resend</button>{" "}
              <button className="text-action text-danger" onClick={() => cancel(item)}>Cancel</button>
            </>
          )}
        />
      )}
      <FormModal open={open} title={title} description="An email with a link valid for 72 hours will be sent." submitLabel="Send invitation" onClose={close} onSubmit={send}>
        <InputField label="Email" type="email" value={email} onChange={setEmail} />
        {!isAdmin && <SelectField label="Role" value={role} onChange={setRole} options={EMPLOYEE_ROLES.map((r) => [r, ROLE_LABELS[r]])} />}
      </FormModal>
    </section>
  );
}

export default function InvitationsPage({ embedded = false }) {
  const { user } = useAuth();
  if (!["Admin", "Manager"].includes(user?.role)) return <p>Access denied.</p>;
  const list = <InvitationsList isAdmin={user.role === "Admin"} />;
  return embedded ? list : <div className="module-page">{list}</div>;
}
