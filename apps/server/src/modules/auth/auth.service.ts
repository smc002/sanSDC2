import { Injectable } from "@nestjs/common";
import { DemoRepository } from "../../infra/db/demo.repository";
import type { ProfileState } from "@sdc/shared";

@Injectable()
export class AuthService {
  constructor(private readonly repository: DemoRepository) {}

  createGuestProfile(): ProfileState {
    const id = `player-${Math.random().toString(36).slice(2, 10)}`;
    const profile: ProfileState = {
      playerId: id,
      name: `校尉${id.slice(-4)}`,
      gold: 1200,
      ownedBookIds: ["book_tiger", "book_plume", "book_granary"],
      selectedBookIds: []
    };
    return this.repository.saveProfile(profile);
  }
}
