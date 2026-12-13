import { useState } from "react";
import { Plus } from "lucide-react";
import { Button, DataTable } from "../../components/ui.jsx";
import { adminService } from "../../services/adminService.js";
import { FormModal, InputField, SelectField } from "./FormModal.jsx";
import { rows, tnd, useData } from "./shared.js";

const FEATURES = ["inventory", "purchasing", "sales", "finance", "reports", "multi_warehouse"];
const EMPTY_PLAN = { name: "", monthly: "", yearly: "", features: [] };
const EMPTY_SUB = { companyId: "", planId: "", cycle: "monthly" };
const EMPTY_PAY = { subscriptionId: "", amount: "", method: "bank_transfer", reference: "" };

const load = async () => {
  const [plans, companies, subscriptions, payments] = await Promise.all([
    adminService.plans(), adminService.companies(), adminService.subscriptions(), adminService.payments(),
  ]);
  return { plans, companies: companies.items, subscriptions: subscriptions.items, payments: payments.items };
};

const state = (s) => (s.status === "cancelled" ? "Cancelled" : new Date(s.endsAt) <= new Date() ? "Expired" : "Active");

export default function SubscriptionsTab() {
  const { data, error, run } = useData(load);
  const [modal, setModal] = useState(null); // "plan" | "subscription" | "payment"
  const [plan, setPlan] = useState(EMPTY_PLAN);
  const [sub, setSub] = useState(EMPTY_SUB);
  const [pay, setPay] = useState(EMPTY_PAY);
  if (!data) return <p>{error || "Loading…"}</p>;

  const close = () => setModal(null);
  const openPlan = (values = EMPTY_PLAN) => { setPlan(values); setModal("plan"); };
  const openSubscription = () => { setSub(EMPTY_SUB); setModal("subscription"); };
  const openPayment = () => { setPay(EMPTY_PAY); setModal("payment"); };
  const set = (setter) => (name) => (value) => setter((current) => ({ ...current, [name]: value }));
  const planField = set(setPlan);
  const subField = set(setSub);
  const payField = set(setPay);
  const toggleFeature = (feature) => setPlan({
    ...plan,
    features: plan.features.includes(feature) ? plan.features.filter((f) => f !== feature) : [...plan.features, feature],
  });

  const savePlan = () => {
    const values = {
      name: plan.name,
      priceMonthlyMillis: Math.round(Number(plan.monthly) * 1000),
      priceYearlyMillis: Math.round(Number(plan.yearly) * 1000),
      features: plan.features,
    };
    return run(() => (plan.id ? adminService.updatePlan(plan.id, values) : adminService.createPlan(values)), "Plan saved.");
  };
  const addSubscription = () => run(() => adminService.createSubscription(sub), "Subscription created.");
  const addPayment = () => {
    const { subscriptionId, amount, ...rest } = pay;
    return run(() => adminService.addPayment(subscriptionId, { ...rest, amountMillis: Math.round(Number(amount) * 1000) }), "Payment recorded.");
  };

  const subscriptionLabel = (s) => `${s.companyId?.name} · ${s.planId?.name} · ${state(s)}`;

  return (
    <>
      <section className="content-card">
        <div className="card-toolbar"><div><h2>Plans</h2><span>Prices in TND</span></div><Button onClick={() => openPlan()}><Plus size={16} />Add plan</Button></div>
        <DataTable
          columns={[["name", "Plan"], ["monthly", "Monthly (TND)"], ["yearly", "Yearly (TND)"], ["state", "Status", "status"]]}
          rows={rows(data.plans, (p) => ({ monthly: tnd(p.priceMonthlyMillis), yearly: tnd(p.priceYearlyMillis), state: p.active ? "Active" : "Inactive" }))}
          rowActions={(p) => (
            <>
              <button className="text-action" onClick={() => openPlan({ id: p.id, name: p.name, monthly: p.monthly, yearly: p.yearly, features: p.features })}>Edit</button>{" "}
              <button className="text-action" onClick={() => run(() => adminService.updatePlan(p.id, { active: !p.active }), "Plan updated.")}>{p.active ? "Disable" : "Enable"}</button>
            </>
          )}
        />
      </section>

      <section className="content-card">
        <div className="card-toolbar"><div><h2>Subscriptions</h2><span>A new one replaces the company's current one</span></div><Button onClick={openSubscription}><Plus size={16} />New subscription</Button></div>
        <DataTable
          columns={[["company", "Company"], ["plan", "Plan"], ["endsAt", "Ends", "date"], ["state", "Status", "status"]]}
          rows={rows(data.subscriptions, (s) => ({ company: s.companyId?.name, plan: s.planId?.name, state: state(s) }))}
          rowActions={(s) => s.status === "active" && <button className="text-action" onClick={() => window.confirm("Cancel this subscription?") && run(() => adminService.cancelSubscription(s.id), "Subscription cancelled.")}>Cancel</button>}
        />
      </section>

      <section className="content-card">
        <div className="card-toolbar"><div><h2>Payments</h2><span>Recorded manually</span></div><Button onClick={openPayment}><Plus size={16} />Record payment</Button></div>
        <DataTable
          columns={[["company", "Company"], ["amount", "Amount (TND)"], ["method", "Method"], ["paidAt", "Date", "date"]]}
          rows={rows(data.payments, (p) => ({ company: p.companyId?.name, amount: tnd(p.amountMillis) }))}
        />
      </section>

      <FormModal open={modal === "plan"} title={plan.id ? "Edit plan" : "Add plan"} submitLabel="Save plan" onClose={close} onSubmit={savePlan}>
        <InputField label="Plan name" value={plan.name} onChange={planField("name")} />
        <div className="form-grid">
          <InputField label="Monthly price (TND)" type="number" value={plan.monthly} onChange={planField("monthly")} />
          <InputField label="Yearly price (TND)" type="number" value={plan.yearly} onChange={planField("yearly")} />
        </div>
        <div>{FEATURES.map((f) => <label key={f} className="checkbox-field"><input type="checkbox" checked={plan.features.includes(f)} onChange={() => toggleFeature(f)} /><span>{f}</span></label>)}</div>
      </FormModal>

      <FormModal open={modal === "subscription"} title="New subscription" submitLabel="Create subscription" onClose={close} onSubmit={addSubscription}>
        <SelectField label="Company" value={sub.companyId} onChange={subField("companyId")} options={data.companies.map((c) => [c._id, c.name])} />
        <SelectField label="Plan" value={sub.planId} onChange={subField("planId")} options={data.plans.filter((p) => p.active).map((p) => [p._id, p.name])} />
        <SelectField label="Billing" value={sub.cycle} onChange={subField("cycle")} options={[["monthly", "Monthly"], ["yearly", "Yearly"]]} />
      </FormModal>

      <FormModal open={modal === "payment"} title="Record payment" submitLabel="Record payment" onClose={close} onSubmit={addPayment}>
        <SelectField label="Subscription" value={pay.subscriptionId} onChange={payField("subscriptionId")} options={data.subscriptions.map((x) => [x._id, subscriptionLabel(x)])} />
        <InputField label="Amount (TND)" type="number" value={pay.amount} onChange={payField("amount")} />
        <SelectField label="Method" value={pay.method} onChange={payField("method")} options={[["cash", "Cash"], ["bank_transfer", "Bank transfer"], ["cheque", "Cheque"]]} />
        <InputField label="Reference" required={false} value={pay.reference} onChange={payField("reference")} />
      </FormModal>
    </>
  );
}
