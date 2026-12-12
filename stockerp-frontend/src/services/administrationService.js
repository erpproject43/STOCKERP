import { createResourceService } from "./resourceService.js";

export const companySettingsService = createResourceService("/administration/company");
export const usersService = createResourceService("/administration/users");
export const notificationsService = createResourceService("/administration/notifications");
export const subscriptionService = createResourceService("/administration/subscription");
