import { Injectable } from "@nestjs/common";
import type { MatchEvent, MatchState } from "@sdc/shared";
import { InventoryService } from "../inventory/inventory.service";
import { EncounterService } from "../encounter/encounter.service";

@Injectable()
export class SimulationService {
  constructor(
    private readonly inventoryService: InventoryService,
    private readonly encounterService: EncounterService
  ) {}

  tickMatch(match: MatchState, now: number): MatchEvent[] {
    const emitted: MatchEvent[] = [];

    for (const player of Object.values(match.players)) {
      const action = player.action;
      if (!action || !player.alive) {
        continue;
      }

      if (action.type === "moving" && action.endsAt && action.targetCityId && action.endsAt <= now) {
        const currentCity = match.cities[player.cityId];
        const targetCity = match.cities[action.targetCityId];
        if (currentCity && targetCity) {
          currentCity.occupants = currentCity.occupants.filter((id) => id !== player.playerId);
          targetCity.occupants = [...new Set([...targetCity.occupants, player.playerId])];
          player.cityId = targetCity.cityId;
          player.action = null;
          emitted.push({
            id: `evt-${now}-${player.playerId}-move`,
            type: "evt.player.actionCancelled",
            at: now,
            payload: { playerId: player.playerId, cityId: targetCity.cityId }
          });

          const enemy = targetCity.occupants.find((id) => id !== player.playerId && match.players[id]?.alive);
          if (enemy) {
            const encounter = this.encounterService.createEncounter(match, player.playerId, enemy, "city_entry", now);
            match.encounters[encounter.encounterId] = encounter;
            player.pendingEncounterId = encounter.encounterId;
            match.players[enemy]!.pendingEncounterId = encounter.encounterId;
            emitted.push({
              id: `evt-${encounter.encounterId}`,
              type: "evt.encounter.warning",
              at: now,
              payload: { encounterId: encounter.encounterId, playerIds: [player.playerId, enemy], reason: encounter.reason }
            });
          }
        }
      }

      if (action.type === "searching" && action.nextTickAt && action.nextTickAt <= now) {
        const city = match.cities[player.cityId];
        if (!city || city.exhausted) {
          player.action = null;
          continue;
        }
        const result = this.inventoryService.applySearchTick(player, city.danger, city.resourcePool, now + player.playerId.length);
        match.players[player.playerId] = result.player;
        city.resourcePool = Math.max(0, city.resourcePool - 1);
        city.exhausted = city.resourcePool <= 0;
        match.players[player.playerId]!.action = {
          ...action,
          nextTickAt: now + 4000
        };

        emitted.push({
          id: `evt-${now}-${player.playerId}-search`,
          type: "evt.room.delta",
          at: now,
          payload: {
            playerId: player.playerId,
            cityId: city.cityId,
            loot: result.loot,
            dropped: result.dropped
          }
        });

        if (city.exhausted) {
          emitted.push({
            id: `evt-${now}-${city.cityId}-empty`,
            type: "evt.city.exhausted",
            at: now,
            payload: { cityId: city.cityId }
          });
        }

        const ambusher = city.occupants.find((id) => id !== player.playerId && match.players[id]?.ambushing);
        if (ambusher) {
          const encounter = this.encounterService.createEncounter(match, ambusher, player.playerId, "ambush", now + 1);
          match.encounters[encounter.encounterId] = encounter;
          match.players[ambusher]!.pendingEncounterId = encounter.encounterId;
          match.players[player.playerId]!.pendingEncounterId = encounter.encounterId;
          emitted.push({
            id: `evt-${encounter.encounterId}-ambush`,
            type: "evt.encounter.warning",
            at: now,
            payload: { encounterId: encounter.encounterId, playerIds: [ambusher, player.playerId], reason: encounter.reason }
          });
        }
      }

      if (action.type === "extracting" && action.endsAt && action.endsAt <= now) {
        player.action = null;
        emitted.push({
          id: `evt-${now}-${player.playerId}-extract`,
          type: "evt.extract.completed",
          at: now,
          payload: { playerId: player.playerId }
        });
      }
    }

    if (match.room.bossPatrol.nextMoveAt <= now) {
      const currentIndex = match.room.bossPatrol.path.indexOf(match.room.bossPatrol.currentCityId);
      const nextCity = match.room.bossPatrol.path[(currentIndex + 1) % match.room.bossPatrol.path.length]!;
      match.room.bossPatrol.currentCityId = nextCity;
      match.room.bossPatrol.targetCityId = match.room.bossPatrol.path[(currentIndex + 2) % match.room.bossPatrol.path.length]!;
      match.room.bossPatrol.nextMoveAt = now + 12000;
      emitted.push({
        id: `evt-${now}-boss`,
        type: "evt.room.delta",
        at: now,
        payload: { bossCityId: nextCity, bossTargetCityId: match.room.bossPatrol.targetCityId }
      });
    }

    match.events.push(...emitted);
    return emitted;
  }
}
