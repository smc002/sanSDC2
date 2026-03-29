import { Injectable } from "@nestjs/common";
import { MockCombatAdapter } from "@sdc/combat-sdk";
import type { MatchState } from "@sdc/shared";
import { ContentService } from "../content/content.service";

@Injectable()
export class CombatService {
  private readonly adapter = new MockCombatAdapter();

  constructor(private readonly contentService: ContentService) {}

  resolveMatchCombat(match: MatchState, attackerId: string, defenderId: string, seed: number) {
    const attacker = match.players[attackerId];
    const defender = match.players[defenderId];
    const toBooks = (ids: string[]) =>
      ids
        .map((id) => this.contentService.getBook(id))
        .filter((book): book is { id: string; name: string; powerBonus: number } => Boolean(book))
        .map((book) => ({ id: book.id, name: book.name, powerBonus: book.powerBonus }));

    return this.adapter.resolve({
      seed,
      attackers: {
        playerId: attackerId,
        health: attacker.health,
        books: toBooks(attacker.inventory.carriedBookIds),
        generals: attacker.squad.deployedSlots
      },
      defenders: {
        playerId: defenderId,
        health: defender.health,
        books: toBooks(defender.inventory.carriedBookIds),
        generals: defender.squad.deployedSlots
      }
    });
  }
}
