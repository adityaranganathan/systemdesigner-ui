import { api } from './config.js';
import { NodeType } from '../components/Node';

export async function fetchSystem(systemId, signal) {
  const { data } = await api.get(`/api/systems/${systemId}`, { signal });
  return { ...data, nodes: data.nodes.map(node => ({ ...node, type: NodeType })) };
}

export async function createSystem(signal) {
  const { data } = await api.post('/api/systems', undefined, { signal });
  return data;
}

export async function startSystem(systemId, signal) {
  await api.put(`/api/systems/${systemId}/start`, undefined, { signal });
}
