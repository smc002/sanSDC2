import { Injectable } from "@nestjs/common";
import { estimateSquadPower } from "@sdc/shared";
import type { EncounterState, MatchState } from "@sdc/shared";
import { ContentService } from "../content/content.service";

@Injectable()
export class EncounterService {
  constructor(private readonly contentService: ContentService) {}

  createEncounter(
    match: MatchState,
    attackerId: string,
    defenderId: string,
    reason: EncounterState["reason"],
    seed: number
  ): EncounterState {
    const attacker = match.players[attackerId]!;
    const defender = match.players[defenderId]!;
    const encounterId = `enc-${seed}-${attackerId.slice(-2)}${defenderId.slice(-2)}`;
    const attackerBooks = attacker.inventory.carriedBookIds
      .map((id) => this.contentService.getBook(id))
      .filter((book): book is NonNullable<ReturnType<ContentService["getBook"]>> => Boolean(book));
    const defenderBooks = defender.inventory.carriedBookIds
      .map((id) => this.contentService.getBook(id))
      .filter((book): book is NonNullable<ReturnType<ContentService["getBook"]>> => Boolean(book));

    return {
      encounterId,
      attackers: [attackerId],
      defenders: [defenderId],
      status: "warning",
      previewPower: {
        [attackerId]: estimateSquadPower(attacker.squad, attackerBooks),
        [defenderId]: estimateSquadPower(defender.squad, defenderBooks)
      },
      startedAt: Date.now(),
      reason
    };
  }

  previewLabel(encounter: EncounterState, playerId: string) {
    const power = encounter.previewPower[playerId] ?? 0;
    const enemyId = [...encounter.attackers, ...encounter.defenders].find((id) => id !== playerId);
    const enemyPower = enemyId ? encounter.previewPower[enemyId] ?? 0 : power;
    const ratio = enemyPower <= 0 ? 1 : power / enemyPower;
    if (ratio >= 1.25) {
      return "advantage";
    }
    if (ratio <= 0.8) {
      return "risky";
    }
    return "even";
  }
}
