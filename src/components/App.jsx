import { useState, useEffect, useRef, useCallback } from 'react';
import { Button, Center, Spinner, Text, VStack } from '@chakra-ui/react';

import { createSystem, fetchSystem } from '../services/system.js';
import { Playground } from './Playground.jsx';

import '../index.css';

const SYSTEM_ID_KEY = 'systemId';

function readSystemId() {
  try {
    return sessionStorage.getItem(SYSTEM_ID_KEY);
  } catch {
    return null;
  }
}

function saveSystemId(id) {
  try {
    sessionStorage.setItem(SYSTEM_ID_KEY, id);
  } catch {
    // The current page can still use the system when storage is disabled.
  }
}

export default function App() {
  const [system, setSystem] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const systemId = useRef(readSystemId());

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        if (systemId.current) {
          try {
            const saved = await fetchSystem(systemId.current, signal);
            if (!signal.aborted) setSystem(saved);
            return;
          } catch (error) {
            if (error.response?.status !== 404) throw error;
          }
        }

        const { id } = await createSystem(signal);
        if (signal.aborted) return;
        systemId.current = id;
        saveSystemId(id);
        const created = await fetchSystem(id, signal);
        if (!signal.aborted) setSystem(created);
      } catch {
        if (!signal.aborted) setFailed(true);
      }
    }

    // React's development mount check can cancel this before a POST is sent.
    const timer = setTimeout(load, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setFailed(false);
    setSystem(null);
    setAttempt(value => value + 1);
  }, []);

  if (system) return <Playground system={system} onReload={retry} />;

  return (
    <Center height="100vh">
      {failed ? (
        <VStack role="alert">
          <Text>Couldn’t load System Designer.</Text>
          <Button onClick={retry}>Retry</Button>
        </VStack>
      ) : <Spinner label="Loading System Designer" />}
    </Center>
  );
}
