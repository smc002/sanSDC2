import { Body, Controller, Headers, Post } from "@nestjs/common";
import { MatchmakingService } from "./matchmaking.service";

@Controller("match")
export class MatchmakingController {
  constructor(private readonly matchmakingService: MatchmakingService) {}

  @Post("join")
  join(@Headers("x-player-id") playerId: string) {
    return this.matchmakingService.join(playerId);
  }

  @Post("reconnect")
  reconnect(
    @Headers("x-player-id") playerId: string,
    @Body() body: { matchId: string }
  ) {
    return this.matchmakingService.reconnect(playerId, body.matchId);
  }

  @Post("leave")
  leave(@Headers("x-player-id") playerId: string) {
    return this.matchmakingService.leave(playerId);
  }
}
