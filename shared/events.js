// Socket event names. See docs/DECISIONS.md#shared-files-are-browser-safe
export const EVENTS = Object.freeze({
  GAME_PAUSE: 'game:pause',
  GAME_PLAY: 'game:play',
  ROOM_ABANDONED: 'room:abandoned',
  ROOM_CREATE: 'room:create',
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
  ROOM_READY: 'room:ready',
  ROOM_REMATCH: 'room:rematch',
  ROOM_RECONNECT: 'room:reconnect',
  ROOM_STATE: 'room:state',
  ROOM_SWAP: 'room:swap',
  ROOM_SWAP_CANCEL: 'room:swap-cancel',
  ROOM_SWAP_REPLY: 'room:swap-reply',
  ROOM_TEAM: 'room:team',
  ROOMS_PUBLIC: 'rooms:public',
  ROUND_OVER: 'round:over'
})
