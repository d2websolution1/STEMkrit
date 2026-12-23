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

    if (socket) {
      socket.on('data:updated', handler);
    }

    const onFocus = () => cbRef.current({ resource: 'focus' });
    window.addEventListener('focus', onFocus);

    const interval = !socket
      ? setInterval(() => {
          if (document.visibilityState === 'visible') {
            cbRef.current({ resource: 'poll' });
          }
        }, 10000)
      : null;

    return () => {
      if (socket) socket.off('data:updated', handler);
      window.removeEventListener('focus', onFocus);
      if (interval) clearInterval(interval);
    };
  }, [JSON.stringify(resources)]);
}
