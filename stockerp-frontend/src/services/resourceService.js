import apiClient from "./apiClient.js";

export function createResourceService(resourcePath) {
  return {
    async list(params) {
      const { data } = await apiClient.get(resourcePath, { params });
      return data;
    },
    async get(id) {
      const { data } = await apiClient.get(`${resourcePath}/${encodeURIComponent(id)}`);
      return data;
    },
    async create(values) {
      const { data } = await apiClient.post(resourcePath, values);
      return data;
    },
    async update(id, values) {
      const { data } = await apiClient.patch(`${resourcePath}/${encodeURIComponent(id)}`, values);
      return data;
    },
    async remove(id) {
      const { data } = await apiClient.delete(`${resourcePath}/${encodeURIComponent(id)}`);
      return data;
    },
  };
}
