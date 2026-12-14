import { api } from './config.js';
import { NodeType } from '../components/Node';

export async function createNode(systemId, nodeData, signal) {
  const { data } = await api.post(`/api/systems/${systemId}/nodes`, nodeData.data, { signal });
  return { ...data, type: NodeType };
}

export async function updateNodePosition(systemId, nodeId, position, signal) {
  await api.patch(`/api/systems/${systemId}/nodes/${nodeId}`, position, { signal });
}

export async function deleteNodes(systemId, nodes, signal) {
  const ids = new URLSearchParams(nodes.map(node => ['id', node.id]));
  await api.delete(`/api/systems/${systemId}/nodes?${ids}`, { signal });
}
