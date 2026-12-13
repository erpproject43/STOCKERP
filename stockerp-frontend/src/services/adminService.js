import apiClient from "./apiClient.js";

const data = (request) => request.then((response) => response.data);
const get = (url, params) => data(apiClient.get(url, { params }));
const post = (url, body) => data(apiClient.post(url, body));
const patch = (url, body) => data(apiClient.patch(url, body));
const list = (url, params) => get(url, { limit: 100, ...params });

export const adminService = {
  stats: () => get("/admin/stats"),
  companies: () => list("/admin/companies"),
  company: (id) => get(`/admin/companies/${id}`),
  setCompanyStatus: (id, status) => patch(`/admin/companies/${id}/status`, { status }),
  managers: () => list("/admin/managers"),
  setManagerStatus: (id, active) => patch(`/admin/managers/${id}/status`, { active }),
  updateManager: (id, values) => patch(`/admin/managers/${id}`, values),
  resetManager: (id) => post(`/admin/managers/${id}/reset-access`),
  plans: () => get("/admin/plans"),
  createPlan: (values) => post("/admin/plans", values),
  updatePlan: (id, values) => patch(`/admin/plans/${id}`, values),
  subscriptions: () => list("/admin/subscriptions"),
  createSubscription: (values) => post("/admin/subscriptions", values),
  cancelSubscription: (id) => patch(`/admin/subscriptions/${id}/cancel`),
  payments: () => list("/admin/payments"),
  addPayment: (id, values) => post(`/admin/subscriptions/${id}/payments`, values),
  tickets: () => list("/admin/support-tickets"),
  updateTicket: (id, values) => patch(`/admin/support-tickets/${id}`, values),
  activityLogs: () => list("/admin/activity-logs"),
  errorLogs: () => list("/admin/error-logs"),
};
