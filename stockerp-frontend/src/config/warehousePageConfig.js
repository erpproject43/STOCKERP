// Même rôle que managerPageConfig.js, pour le rôle Warehouse.
// La clé = page.dataKey de vos pages existantes (voir resolveResource pour les alias).

const ALIASES = {
  stockAdjustments: "myAdjustments", // la page Adjustments devient « Mes ajustements » (lecture seule)
  stockTransfers: "transfers",
  inventoryCounts: "counts",
};
export const resolveResource = (page) => ALIASES[page.dataKey] ?? page.dataKey;

const draftStatuses = [["draft", "Draft"], ["validated", "Validated"]];

export const warehousePageConfig = {
  products: {
    searchable: true,
    locations: true,
    columns: [["name", "Product"], ["sku", "SKU"], ["barcode", "Barcode"], ["category", "Category"], ["unit", "Unit"], ["minimum", "Minimum"], ["available", "Available"]],
  },
  categories: {
    columns: [["name", "Name"], ["code", "Code"], ["description", "Description"], ["status", "Status", "status"]],
  },
  warehouses: {
    columns: [["name", "Name"], ["code", "Code"], ["city", "City"], ["capacity", "Capacity"], ["status", "Status", "status"]],
  },
  stock: {
    columns: [["product", "Product"], ["sku", "SKU"], ["warehouse", "Warehouse"], ["onHand", "On hand"], ["reserved", "Reserved"], ["available", "Available"]],
  },
  reservations: {
    columns: [["product", "Product"], ["sku", "SKU"], ["warehouse", "Warehouse"], ["onHand", "On hand"], ["reserved", "Reserved"], ["available", "Available"]],
  },
  stockMovements: {
    filters: [{ name: "direction", label: "All movements", options: [["in", "Entries"], ["out", "Exits"]] }],
    columns: [["date", "Date", "date"], ["reference", "Reference"], ["type", "Type", "status"], ["product", "Product"], ["warehouse", "Warehouse"], ["quantity", "Quantity"], ["responsible", "By"]],
  },
  myAdjustments: {
    columns: [["date", "Date", "date"], ["product", "Product"], ["warehouse", "Warehouse"], ["quantity", "Variance"], ["reason", "Reason"], ["status", "Status", "status"]],
  },

  // réception : commandes fournisseurs à recevoir, puis brouillon, puis validation (le stock augmente)
  goodsReceipts: {
    kind: "flow",
    filters: [],
    columns: [["reference", "Receipt"], ["supplier", "Supplier"], ["warehouse", "Warehouse"], ["received", "Date", "date"], ["status", "Status", "status"]],
    validateLabel: "Validate & update stock",
    validatedMessage: "Receipt validated. Stock increased.",
    source: {
      resource: "receiptsToReceive",
      title: "Purchase orders to receive",
      partyKey: "supplier",
      partyLabel: "Supplier",
      action: "Receive",
      idKey: "purchaseOrderId",
      qtyLabel: "Received",
      extraKey: "damaged",
      extraLabel: "Damaged",
      createdMessage: (result) => `Receipt ${result.receipt?.reference} saved as draft${result.discrepancies?.length ? ` with ${result.discrepancies.length} discrepancy line(s)` : ""}.`,
    },
  },

  // livraison : commandes clients à préparer, puis brouillon, puis validation (le stock diminue)
  deliveries: {
    kind: "flow",
    filters: [{ name: "status", label: "All statuses", options: draftStatuses }],
    columns: [["reference", "Delivery"], ["customer", "Customer"], ["warehouse", "Warehouse"], ["date", "Date", "date"], ["status", "Status", "status"]],
    validateLabel: "Validate & update stock",
    validatedMessage: "Delivery validated. Stock decreased.",
    source: {
      resource: "ordersToDeliver",
      title: "Orders to prepare",
      partyKey: "customer",
      partyLabel: "Customer",
      action: "Prepare",
      idKey: "orderId",
      qtyLabel: "Prepared",
      extraKey: "unavailable",
      extraLabel: "Unavailable",
      createdMessage: (result) => `Delivery ${result.reference} saved as draft.`,
    },
  },

  transfers: {
    kind: "transfers",
    primaryAction: "New transfer",
    columns: [["reference", "Reference"], ["from", "From"], ["to", "To"], ["items", "Lines"], ["date", "Date", "date"], ["status", "Status", "status"]],
  },
  counts: {
    kind: "counts",
    primaryAction: "Start count",
    columns: [["reference", "Reference"], ["warehouse", "Warehouse"], ["date", "Scheduled", "date"], ["status", "Status", "status"]],
  },
};
