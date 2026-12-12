import { createResourceService } from "./resourceService.js";

export const customersService = createResourceService("/sales/customers");
export const quotationsService = createResourceService("/sales/quotations");
export const ordersService = createResourceService("/sales/orders");
export const deliveriesService = createResourceService("/sales/deliveries");
