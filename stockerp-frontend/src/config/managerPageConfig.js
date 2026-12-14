const text = (name, label, options = {}) => ({ name, label, type: "text", ...options });
const number = (name, label, options = {}) => ({ name, label, type: "number", ...options });
const select = (name, label, options = []) => ({ name, label, type: "select", options });
const textarea = (name, label, options = {}) => ({ name, label, type: "textarea", ...options });

const configs = {
  products: {
    searchable: true,
    statuses: ["active", "inactive"],
    canCreate: true,
    canUpdate: true,
    columns: [
      ["name", "Product"], ["sku", "SKU / Barcode"], ["category", "Category"],
      ["purchase", "Purchase", "currency"], ["selling", "Selling", "currency"],
      ["minimum", "Minimum"], ["status", "Status", "status"],
    ],
    fields: [
      text("name", "Product name"),
      text("sku", "SKU / barcode"),
      select("categoryId", "Category"),
      number("purchase", "Purchase price", { required: false }),
      number("selling", "Selling price"),
      number("minimum", "Minimum stock", { required: false }),
    ],
  },
  categories: {
    searchable: true,
    statuses: ["active", "inactive"],
    canCreate: true,
    canUpdate: true,
    columns: [["name", "Category"], ["code", "Category code"], ["parent", "Parent"], ["status", "Status", "status"]],
    fields: [text("name", "Category name"), text("code", "Category code"), select("parentId", "Parent category", [])],
  },
  warehouses: {
    searchable: true,
    statuses: ["active", "inactive"],
    canCreate: true,
    canUpdate: true,
    columns: [["name", "Warehouse"], ["code", "Code"], ["city", "City"], ["manager", "Manager"], ["capacity", "Capacity"], ["status", "Status", "status"]],
    fields: [
      text("name", "Warehouse name"),
      text("code", "Code", { required: false }),
      text("city", "City", { required: false }),
      text("manager", "Manager", { required: false }),
      number("capacity", "Capacity", { required: false }),
    ],
  },
  stock: {
    columns: [
      ["product", "Product"], ["sku", "SKU"], ["warehouse", "Warehouse"],
      ["onHand", "On hand"], ["reserved", "Reserved"], ["available", "Available"],
      ["averageCost", "Average cost", "currency"], ["stockValue", "Stock value", "currency"],
    ],
  },
  stockMovements: {
    columns: [
      ["reference", "Reference"], ["date", "Date", "date"], ["type", "Type", "status"],
      ["product", "Product"], ["quantity", "Quantity"], ["source", "Source"], ["warehouse", "Warehouse"],
    ],
  },
  stockAdjustments: {
    canCreate: true,
    statuses: ["pending", "approved", "rejected"],
    adjustmentActions: true,
    columns: [
      ["_id", "Adjustment ID"], ["date", "Requested", "date"], ["product", "Product"],
      ["warehouse", "Warehouse"], ["quantity", "Variance"], ["reason", "Reason"],
      ["requestedByName", "Requested by"], ["status", "Status", "status"],
    ],
    fields: [
      select("productId", "Product"),
      select("warehouseId", "Warehouse"),
      number("quantity", "Quantity variance", { allowNegative: true }),
      textarea("reason", "Reason"),
    ],
  },
  purchaseOrders: {
    statuses: ["draft", "submitted", "approved", "rejected", "partially_received", "received", "cancelled"],
    columns: [
      ["reference", "PO number"], ["supplier", "Supplier"],
      ["date", "Created", "date"], ["total", "Total", "currency"],
      ["expectedDeliveryDate", "Expected delivery", "date"], ["status", "Status", "status"],
    ],
  },
  goodsReceipts: {
    statuses: ["draft", "validated"],
    columns: [
      ["reference", "Receipt"], ["supplier", "Supplier"],
      ["quantity", "Received qty"], ["received", "Received", "date"],
      ["status", "Status", "status"],
    ],
  },
  quotations: {
    statuses: ["draft", "sent", "accepted", "rejected", "converted", "expired"],
    columns: [
      ["reference", "Quote"], ["customer", "Customer"], ["date", "Created", "date"],
      ["validUntil", "Valid until", "date"], ["total", "Total", "currency"], ["status", "Status", "status"],
    ],
  },
  customerOrders: {
    statuses: ["draft", "confirmed", "partially_delivered", "delivered", "cancelled"],
    columns: [
      ["reference", "Order"], ["customer", "Customer"],
      ["date", "Created", "date"], ["total", "Total", "currency"], ["status", "Status", "status"],
    ],
  },
  deliveries: {
    statuses: ["draft", "validated"],
    columns: [
      ["reference", "Delivery"], ["customer", "Customer"],
      ["date", "Date", "date"], ["responsible", "Responsible"],
      ["status", "Status", "status"],
    ],
  },
  invoices: {
    statuses: ["draft", "validated", "partial", "paid", "overdue", "cancelled"],
    columns: [
      ["reference", "Invoice"], ["customer", "Customer"], ["issued", "Issued", "date"],
      ["due", "Due", "date"], ["total", "Total", "currency"], ["paid", "Paid", "currency"],
      ["balance", "Balance", "currency"], ["status", "Status", "status"],
    ],
  },
  managerPayments: {
    statuses: ["posted", "voided"],
    columns: [
      ["reference", "Payment"], ["direction", "Direction", "status"],
      ["customer", "Customer"], ["supplier", "Supplier"],
      ["method", "Method"], ["date", "Paid", "date"], ["amount", "Amount", "currency"],
      ["status", "Status", "status"],
    ],
  },
  outstandingInvoices: {
    columns: [
      ["reference", "Invoice"], ["customer", "Customer"], ["issued", "Issued", "date"],
      ["due", "Due", "date"], ["total", "Total", "currency"], ["paid", "Paid", "currency"],
      ["balance", "Outstanding", "currency"], ["status", "Status", "status"],
    ],
  },
  salesReports: {
    statuses: ["validated", "partial", "paid", "overdue"],
    columns: [
      ["reference", "Invoice"], ["customer", "Customer"], ["issued", "Date", "date"],
      ["revenue", "Revenue", "currency"], ["units", "Units"],
    ],
  },
  purchasesReports: {
    statuses: ["approved", "partially_received", "received"],
    columns: [
      ["reference", "Purchase order"], ["supplier", "Supplier"],
      ["date", "Created", "date"], ["expectedDeliveryDate", "Expected delivery", "date"],
      ["total", "Spend", "currency"], ["status", "Status", "status"],
    ],
  },
  inventoryValuation: {
    columns: [
      ["product", "Product"], ["sku", "SKU"], ["warehouse", "Warehouse"],
      ["onHand", "On hand"], ["reserved", "Reserved"], ["available", "Available"],
      ["stockValue", "Stock value", "currency"],
    ],
  },
  financialAging: {
    columns: [
      ["reference", "Invoice"], ["customer", "Customer"], ["issued", "Issued", "date"],
      ["due", "Due", "date"], ["balance", "Outstanding", "currency"], ["status", "Status", "status"],
    ],
  },
  usersRoles: {
    canUpdate: true,
    userActions: true,
    columns: [
      ["name", "User"], ["email", "Email"], ["phone", "Phone"], ["role", "Role"],
      ["createdAt", "Created", "date"], ["status", "Status", "status"],
    ],
    fields: [
      text("name", "Full name"),
      text("phone", "Phone", { required: false }),
      select("role", "Role", ["Accountant", "Sales", "Warehouse", "Purchase"]),
    ],
  },
};

export function getManagerPageConfig(key) {
  return configs[key] || null;
}
