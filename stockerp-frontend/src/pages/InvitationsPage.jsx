import { useState } from "react";
import { Plus } from "lucide-react";
import { Button, DataTable } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { FormModal, InputField, SelectField } from "../modules/superadmin/FormModal.jsx";
import { rows, useData } from "../modules/superadmin/shared.js";
import { authService } from "../services/authservice.js";

const ROLES = ["Warehouse", "Sales", "Accountant", "Purchase"];

function InvitationsList({ isAdmin }) {
  const { data, error, run } = useData(authService.listInvitations);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const title = isAdmin ? "Invite a manager" : "Invite an employee";

  const close = () => { setOpen(false); setEmail(""); setRole(""); };
  const send = () => run(() => authService.invite(isAdmin ? { email } : { email, role }), "Invitation created.");

  return (
    <section className="content-card">
      <div className="card-toolbar">
        <div><h2>Invitations</h2><span>{data?.length ?? 0} records</span></div>
        <Button onClick={() => setOpen(true)}><Plus size={16} />{title}</Button>
      </div>
      {!data ? <p>{error || "Loading…"}</p> : (
        <DataTable
          columns={[["email", "Email"], ["role", "Role"], ["expiresAt", "Expires", "date"], ["state", "Status", "status"]]}
          rows={rows(data, (i) => ({ state: i.status }))}
          rowActions={(item) => item.status === "pending" && (
            <>
              <button className="text-action" onClick={() => run(() => authService.resendInvitation(item.id), "Invitation sent again.")}>Resend</button>{" "}
              <button className="text-action" onClick={() => run(() => authService.revokeInvitation(item.id), "Invitation cancelled.")}>Cancel</button>
            </>
          )}
        />
      )}
      <FormModal open={open} title={title} description="An email with a link valid for 72 hours will be sent." submitLabel="Send invitation" onClose={close} onSubmit={send}>
        <InputField label="Email" type="email" value={email} onChange={setEmail} />
        {!isAdmin && <SelectField label="Role" value={role} onChange={setRole} options={ROLES.map((r) => [r, r])} />}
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
