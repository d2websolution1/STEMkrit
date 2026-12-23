import { useEffect, useRef } from 'react';
import { socket } from '../api/socket';

export function useRealtime(callback, resources = []) {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    const handler = (event) => {
      if (!resources.length || resources.includes(event?.resource)) {
        cbRef.current(event);
      }
    };
    socket.on('data:updated', handler);
    return () => {
      socket.off('data:updated', handler);
    };
  }, [JSON.stringify(resources)]);
}
