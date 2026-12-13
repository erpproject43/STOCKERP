import { useState } from "react";
import { DataTable } from "../../components/ui.jsx";
import { adminService } from "../../services/adminService.js";
import { FormModal } from "./FormModal.jsx";
import { rows, useData } from "./shared.js";

export default function SupportTab() {
  const { data, error, run } = useData(adminService.tickets);
  const [ticket, setTicket] = useState(null);
  if (!data) return <p>{error || "Loading…"}</p>;

  const send = () => run(() => adminService.updateTicket(ticket.id, { reply: ticket.reply, status: "in_progress" }), "Reply saved.");

  return (
    <>
    <section className="content-card">
      <div className="card-toolbar"><div><h2>Support requests</h2><span>{data.total} requests</span></div></div>
      <DataTable
        columns={[["company", "Company"], ["subject", "Subject"], ["createdAt", "Date", "date"], ["state", "Status", "status"]]}
        rows={rows(data.items, (t) => ({ company: t.companyId?.name, state: t.status }))}
        rowActions={(row) => (
          <>
            <button className="text-action" onClick={() => setTicket({ ...row, reply: row.reply || "" })}>Read / reply</button>{" "}
            {row.status !== "closed" && <button className="text-action" onClick={() => run(() => adminService.updateTicket(row.id, { status: "closed" }), "Request closed.")}>Close</button>}
          </>
        )}
      />
    </section>
    <FormModal open={Boolean(ticket)} title={ticket?.subject || ""} description={ticket?.message} submitLabel="Send reply" onClose={() => setTicket(null)} onSubmit={send}>
      <label className="form-field"><span>Your reply</span><textarea rows={5} required value={ticket?.reply || ""} onChange={(e) => setTicket({ ...ticket, reply: e.target.value })} /></label>
    </FormModal>
    </>
  );
}
