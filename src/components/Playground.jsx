import { useState, useEffect, useRef } from 'react';
import { Button, HStack, Text } from '@chakra-ui/react';
import ReactFlow, {
  Controls,
  Background,
  MarkerType,
  Panel,
  applyEdgeChanges,
  applyNodeChanges,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { NodeType, Node } from './Node.jsx';
import { ComponentMenu } from './ComponentMenu';
import { StartButton } from './StartButton';
import { InfoButton } from './InfoButton';

import { VITE_WS_URL } from '../services/config.js';
import { fetchSystem, startSystem } from '../services/system.js';
import { createEdge, deleteEdges } from '../services/edge.js';
import { createNode, updateNodePosition, deleteNodes } from '../services/node.js';

const nodeTypes = { [NodeType]: Node };
const defaultEdgeOptions = {
  animated: true,
  markerEnd: { type: MarkerType.Arrow, height: 40, width: 40 },
};
const retryDelays = [500, 1000, 2000, 4000];

export function Playground({ system, onReload }) {
  const { id } = system;
  const [nodes, setNodes] = useState(system.nodes);
  const [edges, setEdges] = useState(system.edges);
  const [connection, setConnection] = useState('connecting');
  const [error, setError] = useState(null);
  const [starting, setStarting] = useState(false);
  const controller = useRef(null);
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    controller.current = new AbortController();
    const { signal } = controller.current;
    let socket;
    let timer;
    let attempts = 0;

    function reconnect() {
      if (signal.aborted) return;
      if (attempts === retryDelays.length) {
        setConnection('offline');
        return;
      }
      setConnection('reconnecting');
      timer = setTimeout(async () => {
        try {
          await fetchSystem(id, signal);
          if (!signal.aborted) connect();
        } catch (requestError) {
          if (signal.aborted) return;
          if (requestError.response?.status === 404) {
            onReload();
            return;
          }
          reconnect();
        }
      }, retryDelays[attempts++]);
    }

    function connect() {
      let openedAt = 0;
      try {
        socket = new WebSocket(`${VITE_WS_URL}/api/systems/${id}/metrics`);
      } catch {
        reconnect();
        return;
      }
      socket.onopen = () => {
        openedAt = Date.now();
        setConnection('online');
      };
      socket.onclose = () => {
        if (openedAt && Date.now() - openedAt >= 5000) attempts = 0;
        reconnect();
      };
      socket.onmessage = event => {
        let message;
        try {
          message = JSON.parse(event.data);
        } catch {
          return;
        }
        if (!message?.nodeId || !Array.isArray(message.metrics)) return;
        setNodes(current => current.map(node => node.id === message.nodeId
          ? { ...node, data: { ...node.data, metrics: message.metrics } }
          : node));
      };
    }

    timer = setTimeout(connect, 0);
    return () => {
      clearTimeout(timer);
      controller.current.abort();
      if (socket) {
        socket.onopen = socket.onclose = socket.onmessage = null;
        socket.close();
      }
    };
  }, [id, onReload]);

  function run(action) {
    const signal = controller.current.signal;
    // Keep edits in the same order as the visitor's actions.
    queue.current = queue.current.then(async () => {
      if (signal.aborted) return;
      try {
        setError(null);
        await action(signal);
      } catch (requestError) {
        if (signal.aborted) return;
        const { status, data } = requestError.response || {};
        if ((status === 400 || status === 503) && typeof data === 'string' &&
            !data.includes('<') && data.length < 200) {
          setError({ message: data.trim(), reload: false });
        } else {
          setError({ message: 'Couldn’t complete that action.', reload: true });
        }
      }
    });
    return queue.current;
  }

  function start() {
    setStarting(true);
    run(signal => startSystem(id, signal)).then(() => setStarting(false));
  }

  const connectionMessage = {
    reconnecting: 'Reconnecting to simulation…',
    offline: 'Simulation connection lost.',
  }[connection];

  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <ReactFlow
        nodeTypes={nodeTypes}
        nodes={nodes}
        edges={edges}
        onNodesChange={changes => setNodes(current => applyNodeChanges(changes, current))}
        onEdgesChange={changes => setEdges(current => applyEdgeChanges(changes, current))}
        onConnect={params => run(async signal => {
          const edge = await createEdge(id, params, signal);
          setEdges(current => [...current, edge]);
        })}
        onNodeDragStop={(_, node) => run(signal => updateNodePosition(id, node.id, node.position, signal))}
        onNodesDelete={removed => run(async signal => {
          await deleteNodes(id, removed, signal);
          const ids = new Set(removed.map(node => node.id));
          setEdges(current => current.filter(edge => !ids.has(edge.source) && !ids.has(edge.target)));
        })}
        onEdgesDelete={removed => run(signal => deleteEdges(id, removed, signal))}
        defaultEdgeOptions={defaultEdgeOptions}
      >
        <ComponentMenu onAddNode={data => run(async signal => {
          const node = await createNode(id, data, signal);
          setNodes(current => [...current, node]);
        })} />
        <StartButton onClick={start} disabled={connection !== 'online' || starting} />
        <InfoButton />
        {(error || connectionMessage) && (
          <Panel position="top-right">
            <HStack bg="white" boxShadow="sm" p={3} role={error || connection === 'offline' ? 'alert' : 'status'}>
              <Text>{error?.message || connectionMessage}</Text>
              {(error?.reload || connection === 'offline') && <Button onClick={onReload}>Retry</Button>}
            </HStack>
          </Panel>
        )}
        <Controls />
        <Background variant="dots" gap={12} size={1} />
      </ReactFlow>
    </div>
  );
}
