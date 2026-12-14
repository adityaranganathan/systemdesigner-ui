import { api } from './config.js';

export async function createEdge(systemId, edgeData, signal) {
  const { data } = await api.post(`/api/systems/${systemId}/edges`, edgeData, { signal });
  return data;
}

export async function deleteEdges(systemId, edges, signal) {
  const ids = new URLSearchParams(edges.map(edge => ['id', edge.id]));
  await api.delete(`/api/systems/${systemId}/edges?${ids}`, { signal });
}
