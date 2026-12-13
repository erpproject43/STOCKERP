import { useState } from "react";
import { Button, Modal } from "../../components/ui.jsx";

// popup avec formulaire : onSubmit retourne true pour fermer
export function FormModal({ open, title, description, submitLabel, onClose, onSubmit, children }) {
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setBusy(true);
    const ok = await onSubmit();
    setBusy(false);
    if (ok) onClose();
  };
  return (
    <Modal open={open} title={title} description={description} onClose={onClose}>
      <form className="resource-form" onSubmit={submit} noValidate>
        {children}
        <div className="form-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy}>{submitLabel}</Button>
        </div>
      </form>
    </Modal>
  );
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} required>
        <option value="">Choose…</option>
        {options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </label>
  );
}

export function InputField({ label, value, onChange, type = "text", required = true }) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required} {...(type === "number" && { min: 0, step: "any" })} />
    </label>
  );
}
