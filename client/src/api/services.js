import api from './axios';

export const listServices = () => api.get('/services').then((r) => r.data.data);
export const createService = (body) => api.post('/services', body).then((r) => r.data.data);
export const updateService = (id, body) => api.put(`/services/${id}`, body).then((r) => r.data.data);
export const deleteService = (id) => api.delete(`/services/${id}`);
export const getChecks = (id, page = 1, limit = 20) =>
  api.get(`/services/${id}/checks`, { params: { page, limit } }).then((r) => r.data);
export const listIncidents = (params) => api.get('/incidents', { params }).then((r) => r.data);
export const getService = (id) => api.get(`/services/${id}`).then((r) => r.data.data);
export const updateIncident = (id, severity) => api.patch(`/incidents/${id}`, { severity }).then((r) => r.data.data);
export const addIncidentNote = (id, text) => api.post(`/incidents/${id}/notes`, { text }).then((r) => r.data.data);