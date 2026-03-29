import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

export function connectRoomSocket(playerId: string) {
  if (socket) {
    return socket;
  }
  socket = io(process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:3001", {
    transports: ["websocket"],
    query: { playerId }
  });
  return socket;
}

export function getRoomSocket() {
  return socket;
}
