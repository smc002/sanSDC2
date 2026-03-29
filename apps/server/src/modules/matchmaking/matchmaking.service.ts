import { Injectable } from "@nestjs/common";
import { DemoRepository } from "../../infra/db/demo.repository";
import { RoomService } from "../room/room.service";

@Injectable()
export class MatchmakingService {
  constructor(
    private readonly repository: DemoRepository,
    private readonly roomService: RoomService
  ) {}

  join(playerId: string) {
    const existing = this.repository.getMatchByPlayer(playerId);
    if (existing) {
      return {
        matchId: existing.room.matchId,
        snapshot: existing
      };
    }
    return this.roomService.createOrJoinMatch(playerId);
  }

  reconnect(playerId: string, matchId: string) {
    const match = this.repository.getMatch(matchId);
    if (!match) {
      return this.join(playerId);
    }
    return {
      matchId,
      snapshot: match
    };
  }

  leave(playerId: string) {
    this.roomService.forceQuit(playerId);
    return { ok: true };
  }
}
