// Checks "ready" for every seat, which starts a full room
export function startRoom (room) {
  room.players.forEach(p => room.setReady(p.id, true))
  return room
}
