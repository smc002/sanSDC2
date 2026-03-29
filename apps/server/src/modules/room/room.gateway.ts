import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from "@nestjs/websockets";
import type { Server, Socket } from "socket.io";
import { RoomService } from "./room.service";

@WebSocketGateway({
  cors: {
    origin: "*"
  }
})
export class RoomGateway implements OnGatewayInit, OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly roomService: RoomService) {}

  afterInit() {
    this.roomService.setBroadcaster((matchId, event) => {
      this.server.to(matchId).emit(event.type, event.payload);
    });
  }

  handleConnection(client: Socket) {
    const playerId = String(client.handshake.query.playerId ?? "");
    if (!playerId) {
      return;
    }
    try {
      const match = this.roomService.getMatchByPlayer(playerId);
      client.join(match.room.matchId);
      client.emit("evt.room.snapshot", match);
    } catch {
      client.emit("evt.room.snapshot", null);
    }
  }

  @SubscribeMessage("command")
  handleCommand(@ConnectedSocket() client: Socket, @MessageBody() payload: unknown) {
    const playerId = String(client.handshake.query.playerId ?? "");
    const match = this.roomService.handleCommand(playerId, payload);
    client.join(match.room.matchId);
    return {
      event: "evt.room.snapshot",
      data: match
    };
  }
}
