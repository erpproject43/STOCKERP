import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { formatDate, formatTnd, titleCase } from "../utils/format.js";

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}) {
  return (
    <button className={`button button-${variant} button-${size} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function IconButton({ label, className = "", children, ...props }) {
  return (
    <button className={`icon-button ${className}`} aria-label={label} title={label} {...props}>
      {children}
    </button>
  );
}

export function Modal({ open, title, description, onClose, children, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header className="modal-header">
          <div>
            <h2 id="modal-title">{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <IconButton label="Close dialog" onClick={onClose}><X size={18} /></IconButton>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-footer">{footer}</footer>}
      </section>
    </div>,
    document.body,
  );
}

export function StatusBadge({ value }) {
  const normalized = String(value || "Pending").toLowerCase();
  let tone = "neutral";
  if (/paid|active|completed|delivered|accepted|received|ready|approved|reconciled/.test(normalized)) tone = "success";
  if (/unpaid|overdue|low stock|rejected|cancelled|error/.test(normalized)) tone = "danger";
  if (/inactive|unpaid|overdue|low stock|rejected|cancelled|error/.test(normalized)) tone = "danger";
  if (/partial|progress|transit|sent|draft|awaiting|pending|unread|due/.test(normalized)) tone = "warning";
  return <span className={`status-badge status-${tone}`}><span className="status-dot" />{value || "Pending"}</span>;
}

export function StatCard({ label, value, change, icon: Icon, tone = "blue" }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon stat-${tone}`}>{Icon && <Icon size={18} />}</div>
      <div className="stat-copy">
        <span className="stat-label">{label}</span>
        <strong>{value}</strong>
        {change && <span className="stat-change">{change}</span>}
      </div>
    </article>
  );
}

export function DataTable({ columns = [], rows = [], onEdit, onDelete, onRowClick, rowActions }) {
  if (!rows.length) {
    return <div className="empty-state"><span className="empty-icon"><Check size={18} /></span><strong>No records found</strong><span>Try changing your search or filters.</span></div>;
  }
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead><tr>{columns.map(([key, label]) => <th key={key}>{label}</th>)}{(onEdit || onDelete || rowActions) && <th className="table-action-heading">Actions</th>}</tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id || row.id} onClick={() => onRowClick?.(row)} className={onRowClick ? "clickable-row" : ""}>
              {columns.map(([key, , type]) => {
                const value = key.split(".").reduce((current, part) => current?.[part], row);
                return (
                  <td key={key} className={type === "currency" || typeof value === "number" ? "numeric-cell" : ""}>
                    {type === "currency" ? formatTnd(value) : type === "date" ? formatDate(value) : type === "status" ? <StatusBadge value={value} /> : value ?? "—"}
                  </td>
                );
              })}
              {(onEdit || onDelete || rowActions) && (
                <td className="row-actions" onClick={(event) => event.stopPropagation()}>
                  {rowActions?.(row)}
                  {onEdit && <button className="text-action" onClick={() => onEdit(row)}>Edit</button>}
                  {onDelete && <button className="text-action text-danger" onClick={() => onDelete(row)}>Delete</button>}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function FormField({ field, value, onChange, error }) {
  const id = `field-${field.name}`;
  const shared = {
    id,
    name: field.name,
    value: value ?? "",
    onChange,
    placeholder: field.placeholder || "",
    "aria-invalid": Boolean(error),
  };
  return (
    <label className="form-field" htmlFor={id}>
      <span>{field.label}{field.required && <i> *</i>}</span>
      {field.type === "select" ? (
        <select {...shared}>
          <option value="">Select {field.label.toLowerCase()}</option>
          {field.options?.map((option) => {
  const { value: optionValue, label } = typeof option === "object" ? option : { value: option, label: option };
  return <option key={optionValue} value={optionValue}>{label}</option>;
})}
        </select>
      ) : field.type === "textarea" ? (
        <textarea {...shared} rows={3} />
      ) : (
        <input {...shared} type={field.type || "text"} min={field.type === "number" && !field.allowNegative ? "0" : undefined} step={field.type === "number" ? "0.001" : undefined} />
      )}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <div className="pagination">
      <span>Page {page} of {pages}</span>
      <div>
        <button className="pagination-button" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
        <button className="pagination-button" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
      </div>
    </div>
  );
}

export function humanizeKey(key) {
  return titleCase(key);
}
