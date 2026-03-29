import { Injectable } from "@nestjs/common";
import type { GeneralInstance, MatchState, PlayerRuntimeState, SquadState, StarUseFilter } from "@sdc/shared";
import { addGeneralToSquad, instantiateGeneral } from "@sdc/shared";
import { ContentService } from "../content/content.service";

@Injectable()
export class SquadService {
  constructor(private readonly contentService: ContentService) {}

  createInitialSquad(seed: number): SquadState {
    const picks = [0, 1, 2].map((offset) => this.contentService.generals[(seed + offset * 3) % this.contentService.generals.length]!);
    const deployedSlots = picks.map((config, index) => instantiateGeneral(config, "initial", seed + index));
    return {
      deployedSlots: [deployedSlots[0]!, deployedSlots[1]!, deployedSlots[2]!, null, null],
      bench: []
    };
  }

  rerollInitialGeneral(player: PlayerRuntimeState, slotIndex: number, seed: number): PlayerRuntimeState {
    const current = player.squad.deployedSlots[slotIndex];
    if (!current || current.rerollRemaining <= 0) {
      return player;
    }
    const config = this.contentService.generals[(seed + slotIndex + current.name.length) % this.contentService.generals.length]!;
    const replacement = instantiateGeneral(config, "initial", seed + slotIndex + 100);
    replacement.rerollRemaining = 0;

    return {
      ...player,
      squad: {
        ...player.squad,
        deployedSlots: player.squad.deployedSlots.map((slot, index) =>
          index === slotIndex ? replacement : slot
        )
      }
    };
  }

  useStar(player: PlayerRuntimeState, filter: StarUseFilter, seed: number): PlayerRuntimeState {
    if (player.inventory.stars <= 0) {
      return player;
    }
    const candidates = this.contentService.generals.filter((general) => {
      if (filter.faction && general.faction !== filter.faction) {
        return false;
      }
      if (filter.role && general.role !== filter.role) {
        return false;
      }
      return true;
    });

    const selected = candidates[(seed + player.inventory.stars) % Math.max(1, candidates.length)] ?? this.contentService.generals[0]!;
    const squad = addGeneralToSquad(player.squad, instantiateGeneral(selected, "star", seed + 500));

    return {
      ...player,
      squad,
      inventory: {
        ...player.inventory,
        stars: Math.max(0, player.inventory.stars - 1)
      }
    };
  }

  swapFormation(player: PlayerRuntimeState, payload: { fromZone: "bench" | "deployed"; fromIndex: number; toZone: "bench" | "deployed"; toIndex: number }) {
    const deployed = [...player.squad.deployedSlots];
    const bench = [...player.squad.bench];

    const read = (zone: "bench" | "deployed", index: number): GeneralInstance | null =>
      zone === "deployed" ? deployed[index] ?? null : bench[index] ?? null;

    const write = (zone: "bench" | "deployed", index: number, value: GeneralInstance | null) => {
      if (zone === "deployed") {
        deployed[index] = value;
        return;
      }
      if (value) {
        bench[index] = value;
      } else {
        bench.splice(index, 1);
      }
    };

    const from = read(payload.fromZone, payload.fromIndex);
    const to = read(payload.toZone, payload.toIndex);
    write(payload.fromZone, payload.fromIndex, to);
    write(payload.toZone, payload.toIndex, from);

    return {
      ...player,
      squad: { deployedSlots: deployed, bench: bench.filter(Boolean) }
    };
  }

  stealGeneral(match: MatchState, winnerId: string, loserId: string, seed: number): MatchState {
    const loser = match.players[loserId];
    const winner = match.players[winnerId];
    if (!loser || !winner) {
      return match;
    }
    const pool = [
      ...loser.squad.deployedSlots.filter((slot): slot is GeneralInstance => Boolean(slot)),
      ...loser.squad.bench
    ];
    const picked = pool[(seed + pool.length) % Math.max(pool.length, 1)];
    if (!picked) {
      return match;
    }
    winner.squad = addGeneralToSquad(winner.squad, { ...picked, instanceId: `${picked.templateId}-loot-${seed}`, source: "loot" });
    loser.squad = {
      deployedSlots: loser.squad.deployedSlots.map((slot) => (slot?.instanceId === picked.instanceId ? null : slot)),
      bench: loser.squad.bench.filter((general) => general.instanceId !== picked.instanceId)
    };
    return match;
  }
}
