import { Body, Controller, Get, Headers, Post } from "@nestjs/common";
import { MetaService } from "./meta.service";

@Controller("meta")
export class MetaController {
  constructor(private readonly metaService: MetaService) {}

  @Get("profile")
  getProfile(@Headers("x-player-id") playerId: string) {
    return this.metaService.getProfile(playerId);
  }

  @Get("books")
  getBooks(@Headers("x-player-id") playerId: string) {
    return this.metaService.getBooks(playerId);
  }

  @Post("loadout/preview")
  previewLoadout(
    @Headers("x-player-id") playerId: string,
    @Body() body: { selectedBookIds: string[] }
  ) {
    return this.metaService.previewLoadout(playerId, body.selectedBookIds ?? []);
  }

  @Post("loadout/commit")
  commitLoadout(
    @Headers("x-player-id") playerId: string,
    @Body() body: { selectedBookIds: string[] }
  ) {
    return this.metaService.commitLoadout(playerId, body.selectedBookIds ?? []);
  }
}
