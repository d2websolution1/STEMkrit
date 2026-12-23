export function emitDataUpdate(req, resource, payload = {}) {
  const io = req.app?.get('io');
  if (io) {
    io.emit('data:updated', { resource, timestamp: Date.now(), ...payload });
  }
}
