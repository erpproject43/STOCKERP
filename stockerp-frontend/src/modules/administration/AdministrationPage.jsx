import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Bell, Check, CreditCard, Mail, MessageSquare, ShieldCheck,
} from "lucide-react";
import ResourcePage from "../../components/ResourcePage.jsx";
import { Button, DataTable, FormField, StatCard, StatusBadge } from "../../components/ui.jsx";
import { useMockResource } from "../../hooks/useMockResource.js";
import { COMPANY_FIELDS } from "../../routes/pageRegistry.js";
import { useToast } from "../../context/ToastContext.jsx";
import { formatTnd } from "../../utils/format.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { managerService } from "../../services/managerService.js";

const COMPANY_STORAGE_KEY = "stockerp.company-settings";

function readCompanySettings() {
  try {
    return JSON.parse(localStorage.getItem(COMPANY_STORAGE_KEY) || "null") || {
      company: "Carthage Distribution SARL",
      taxId: "1482910/A/M/000",
      address: "Zone Industrielle Charguia II, 2035 Tunis",
      phone: "+216 71 940 210",
      email: "finance@carthage-dist.tn",
      currency: "TND - Tunisian Dinar",
      vat: "19",
      invoicePrefix: "INV-2026-",
      notes: "",
    };
  } catch (error) {
    console.error("Unable to load saved company settings.", error);
    return {};
  }
}

function CompanySettings({ page }) {
  const [values, setValues] = useState(readCompanySettings);
  const { notify } = useToast();
  const [saved, setSaved] = useState(true);
  const change = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setSaved(false);
  };
  const submit = (event) => {
    event.preventDefault();
    if (!values.company?.trim() || !values.email?.trim()) {
      notify("Company name and finance email are required.", "error");
      return;
    }
    try {
      localStorage.setItem(COMPANY_STORAGE_KEY, JSON.stringify(values));
      setSaved(true);
      notify("Company settings saved.");
    } catch (error) {
      console.error("Unable to save company settings.", error);
      notify("Company settings could not be saved in this browser.", "error");
    }
  };
  return (
    <div className="module-page">
      <div className="page-heading-row"><div><div className="eyebrow">ADMINISTRATION</div><h1>{page.title}</h1><p>{page.description}</p></div><Button onClick={submit}><Check size={16} />{saved ? "Save settings" : "Save changes"}</Button></div>
      <div className="settings-layout">
        <aside className="settings-menu"><button className="settings-menu-active"><span>Business identity</span><ArrowRight size={15} /></button><button onClick={() => document.getElementById("currency-tax")?.scrollIntoView({ behavior: "smooth" })}>Currency, tax & numbering</button><button onClick={() => notify("User and role management is available in the Users & Roles module.", "info")}>Operational preferences</button></aside>
        <form className="content-card settings-card" onSubmit={submit}>
          <div className="settings-section-head"><span className="settings-section-icon"><ShieldCheck size={18} /></span><div><h2>Business identity</h2><p>These details appear on invoices and customer documents.</p></div></div>
          <div className="form-grid">{COMPANY_FIELDS.slice(0, 5).map((field) => <FormField key={field.name} field={field} value={values[field.name]} onChange={change} />)}</div>
          <div className="settings-section-head settings-section-spaced" id="currency-tax"><span className="settings-section-icon"><CreditCard size={18} /></span><div><h2>Currency, tax & numbering</h2><p>Configure how transactions and documents are presented.</p></div></div>
          <div className="form-grid">{COMPANY_FIELDS.slice(5).map((field) => <FormField key={field.name} field={field} value={values[field.name]} onChange={change} />)}</div>
          <div className="form-actions"><span className="form-hint">{saved ? "All changes saved" : "You have unsaved changes"}</span><Button type="submit"><Check size={16} />Save settings</Button></div>
        </form>
      </div>
    </div>
  );
}

function ManagerCompanySettings({ page }) {
  const { notify } = useToast();
  const [company, setCompany] = useState({});
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await managerService.company();
      setCompany(result.company || {});
      setSettings(result.settings || {});
    } catch (requestError) {
      const message = requestError.message || "Impossible de charger les paramètres de l'entreprise.";
      setError(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    let active = true;
    managerService.company()
      .then((result) => {
        if (!active) return;
        setCompany(result.company || {});
        setSettings(result.settings || {});
      })
      .catch((requestError) => {
        if (!active) return;
        const message = requestError.message || "Impossible de charger les paramètres de l'entreprise.";
        setError(message);
        notify(message, "error");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [notify]);

  const changeCompany = (event) => setCompany((current) => ({ ...current, [event.target.name]: event.target.value }));
  const changeSettings = (event) => setSettings((current) => ({
    ...current,
    [event.target.name]: event.target.type === "checkbox" ? event.target.checked : event.target.value,
  }));
  const save = async (event) => {
    event?.preventDefault();
    const companyPayload = {
      name: company.name?.trim(),
      taxId: company.taxId || "",
      address: company.address || "",
      phone: company.phone || "",
      ...(company.financeEmail?.trim() ? { financeEmail: company.financeEmail.trim() } : {}),
    };
    const settingsPayload = {
      currency: "TND",
      vatRate: Number(settings.vatRate ?? 19),
      invoicePrefix: settings.invoicePrefix || "INV",
      purchasePrefix: settings.purchasePrefix || "PO",
      allowOverReceipt: Boolean(settings.allowOverReceipt),
    };
    if (!companyPayload.name) {
      notify("Le nom de l'entreprise est obligatoire.", "error");
      return;
    }
    setSaving(true);
    try {
      const [updatedCompany, updatedSettings] = await Promise.all([
        managerService.updateCompany(companyPayload),
        managerService.updateSettings(settingsPayload),
      ]);
      setCompany(updatedCompany);
      setSettings(updatedSettings);
      notify("Paramètres de l'entreprise enregistrés.");
    } catch (requestError) {
      notify(requestError.message || "Les paramètres n'ont pas pu être enregistrés.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="module-page">
      <div className="page-heading-row"><div><div className="eyebrow">ADMINISTRATION</div><h1>{page.title}</h1><p>{page.description}</p></div><Button onClick={save} disabled={loading || saving}><Check size={16} />{saving ? "Saving…" : "Save settings"}</Button></div>
      {loading
        ? <div className="loading-page"><span className="loading-spinner" />Loading company settings…</div>
        : error
          ? <div className="empty-state"><strong>Settings unavailable</strong><span>{error}</span><Button variant="secondary" size="sm" onClick={load}>Retry</Button></div>
          : <div className="settings-layout">
            <aside className="settings-menu"><button className="settings-menu-active"><span>Business identity</span><ArrowRight size={15} /></button><button onClick={() => document.getElementById("manager-company-tax")?.scrollIntoView({ behavior: "smooth" })}>Currency, tax & numbering</button><button onClick={() => document.getElementById("manager-overreceipt")?.scrollIntoView({ behavior: "smooth" })}>Receiving policy</button></aside>
            <form className="content-card settings-card" onSubmit={save}>
              <div className="settings-section-head"><span className="settings-section-icon"><ShieldCheck size={18} /></span><div><h2>Business identity</h2><p>These details are managed by the company Manager.</p></div></div>
              <div className="form-grid">
                <FormField field={{ name: "name", label: "Company name" }} value={company.name} onChange={changeCompany} />
                <FormField field={{ name: "taxId", label: "Tax registration number" }} value={company.taxId} onChange={changeCompany} />
                <FormField field={{ name: "address", label: "Business address" }} value={company.address} onChange={changeCompany} />
                <FormField field={{ name: "phone", label: "Phone" }} value={company.phone} onChange={changeCompany} />
                <FormField field={{ name: "financeEmail", label: "Finance email", type: "email" }} value={company.financeEmail} onChange={changeCompany} />
              </div>
              <div className="settings-section-head settings-section-spaced" id="manager-company-tax"><span className="settings-section-icon"><CreditCard size={18} /></span><div><h2>Currency, tax & numbering</h2><p>The API stores all monetary values in millimes.</p></div></div>
              <div className="form-grid">
                <FormField field={{ name: "currency", label: "Base currency", type: "select", options: ["TND"] }} value="TND" onChange={() => {}} />
                <FormField field={{ name: "vatRate", label: "Default VAT rate", type: "number" }} value={settings.vatRate ?? 19} onChange={changeSettings} />
                <FormField field={{ name: "invoicePrefix", label: "Invoice prefix" }} value={settings.invoicePrefix || "INV"} onChange={changeSettings} />
                <FormField field={{ name: "purchasePrefix", label: "Purchase order prefix" }} value={settings.purchasePrefix || "PO"} onChange={changeSettings} />
                <label className="form-field" id="manager-overreceipt"><span>Allow over-receipt</span><input type="checkbox" name="allowOverReceipt" checked={Boolean(settings.allowOverReceipt)} onChange={changeSettings} /></label>
              </div>
              <div className="form-actions"><span className="form-hint">{saving ? "Saving changes…" : "All changes are persisted to the company API."}</span><Button type="submit" disabled={saving}><Check size={16} />Save settings</Button></div>
            </form>
          </div>}
    </div>
  );
}

function NotificationsPage({ page }) {
  const { records, update } = useMockResource("notifications");
  const [channels, setChannels] = useState({ inApp: true, email: true, lowStock: true, payments: true, deliveries: false });
  const { notify } = useToast();
  const toggle = (key) => setChannels((current) => ({ ...current, [key]: !current[key] }));
  const markAllRead = () => {
    records.forEach((record) => update(record.id, { status: "Read" }));
    notify("All notifications marked as read.");
  };
  const channelCards = [
    { key: "inApp", title: "In-app alerts", description: "See important updates in your workspace.", icon: Bell },
    { key: "email", title: "Email notifications", description: "Send key alerts to your finance email.", icon: Mail },
    { key: "lowStock", title: "Low-stock alerts", description: "Notify me when products fall below minimum.", icon: PackageIcon },
    { key: "payments", title: "Payment reminders", description: "Notify me about due and overdue invoices.", icon: MessageSquare },
  ];
  return (
    <div className="module-page">
      <div className="page-heading-row"><div><div className="eyebrow">ADMINISTRATION</div><h1>{page.title}</h1><p>{page.description}</p></div><Button variant="secondary" onClick={markAllRead}>Mark all as read</Button></div>
      <section className="content-card notification-settings">
        <div className="card-toolbar"><div><h2>Alert channels</h2><span>Choose which operational events should notify your team.</span></div></div>
        <div className="channel-grid">{channelCards.map((item) => { const Icon = item.icon; return <div className="channel-card" key={item.key}><span className="settings-section-icon"><Icon size={18} /></span><div><strong>{item.title}</strong><small>{item.description}</small></div><button className={`switch ${channels[item.key] ? "switch-on" : ""}`} role="switch" aria-checked={channels[item.key]} aria-label={item.title} onClick={() => toggle(item.key)}><span /></button></div>; })}</div>
      </section>
      <section className="content-card"><div className="card-toolbar"><div><h2>Recent notifications</h2><span>{records.filter((item) => item.status === "Unread").length} unread</span></div></div><DataTable columns={[["title", "Notification"], ["category", "Module"], ["date", "Date", "date"], ["status", "Status", "status"]]} rows={records} rowActions={(record) => <button className="text-action" onClick={() => { update(record.id, { status: record.status === "Read" ? "Unread" : "Read" }); notify(record.status === "Read" ? "Notification marked as unread." : "Notification marked as read.", "info"); }}>{record.status === "Read" ? "Mark unread" : "Mark read"}</button>} /></section>
    </div>
  );
}

function PackageIcon() {
  return <CreditCard size={18} />;
}

function SubscriptionPage({ page }) {
  return (
    <div className="module-page">
      <div className="page-heading-row"><div><div className="eyebrow">ADMINISTRATION / BILLING</div><h1>{page.title}</h1><p>{page.description}</p></div><Button variant="secondary">Manage plan</Button></div>
      <div className="subscription-summary">
        <div className="current-plan"><div><span className="plan-tag">CURRENT PLAN</span><h2>Business</h2><p>For growing teams managing daily operations.</p></div><div className="plan-price"><strong>119 <small>TND / month</small></strong><StatusBadge value="Active" /></div><div className="plan-includes"><span>✓ Unlimited products and warehouses</span><span>✓ Team roles and access controls</span><span>✓ Reports and analytics</span></div><Link className="inline-link" to="/plans">Compare plans <ArrowRight size={14} /></Link></div>
        <div className="subscription-meta"><span>Next billing date<strong>12 January 2027</strong></span><span>Payment method<strong>•••• 8910 · Bank card</strong></span><span>Billing contact<strong>finance@carthage-dist.tn</strong></span><span>Annual savings<strong>Save 20% with yearly billing</strong></span></div>
      </div>
      <div className="stat-grid"><StatCard label="Current plan" value="Business" change="Monthly billing" icon={ShieldCheck} tone="blue" /><StatCard label="Monthly amount" value={formatTnd(119)} change="Next renewal 12 Jan" icon={CreditCard} tone="teal" /><StatCard label="Payment status" value="Up to date" change="No action needed" icon={Check} tone="navy" /></div>
      <ResourcePage page={page} compact />
    </div>
  );
}

export default function AdministrationPage({ page }) {
  const { user } = useAuth();
  if (page.formType === "company") return user?.role === "Manager" ? <ManagerCompanySettings page={page} /> : <CompanySettings page={page} />;
  if (page.formType === "notifications") return <NotificationsPage page={page} />;
  if (page.formType === "subscription") return <SubscriptionPage page={page} />;
  return <ResourcePage page={page} />;
}
