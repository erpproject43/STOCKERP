import { createResourceService } from "./resourceService.js";

export const invoicesService = createResourceService("/finance/invoices");
export const customerPaymentsService = createResourceService("/finance/customer-payments");
export const supplierPaymentsService = createResourceService("/finance/supplier-payments");
export const financialOverviewService = createResourceService("/finance/overview");
