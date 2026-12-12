import { createResourceService } from "./resourceService.js";

export const suppliersService = createResourceService("/purchasing/suppliers");
export const purchaseOrdersService = createResourceService("/purchasing/orders");
export const goodsReceiptsService = createResourceService("/purchasing/receipts");
export const supplierPaymentsService = createResourceService("/purchasing/payments");
