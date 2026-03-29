import { Injectable, NotFoundException } from "@nestjs/common";
import { CITIES } from "@sdc/content";
import type { CommandEnvelope, MatchEvent, MatchState, PlayerRuntimeState } from "@sdc/shared";
import { commandEnvelopeSchema } from "@sdc/shared";
import { DemoRepository } from "../../infra/db/demo.repository";
import { ContentService } from "../content/content.service";
import { MetaService } from "../meta/meta.service";
import { SimulationService } from "../simulation/simulation.service";
import { SquadService } from "../squad/squad.service";
import { InventoryService } from "../inventory/inventory.service";
import { EconomyService } from "../economy/economy.service";
import { EncounterService } from "../encounter/encounter.service";
import { ExtractionService } from "../extraction/extraction.service";
import { CombatService } from "../combat/combat.service";

type BroadcastFn = (matchId: string, event: { type: string; payload: unknown }) => void;

@Injectable()
export class RoomService {
  private broadcaster?: BroadcastFn;

  constructor(
    private readonly repository: DemoRepository,
    private readonly contentService: ContentService,
    private readonly metaService: MetaService,
    private readonly simulationService: SimulationService,
    private readonly squadService: SquadService,
    private readonly inventoryService: InventoryService,
    private readonly economyService: EconomyService,
    private readonly encounterService: EncounterService,
    private readonly extractionService: ExtractionService,
    private readonly combatService: CombatService
  ) {}

  setBroadcaster(broadcaster: BroadcastFn) {
    this.broadcaster = broadcaster;
  }

  createOrJoinMatch(playerId: string) {
    const profile = this.metaService.getProfile(playerId);
    const existing = this.repository.listMatches().find((match) =>
      Object.keys(match.players).length < 8 && match.room.phase !== "ended"
    );
    const match = existing ?? this.createMatch();
    if (!match.players[playerId]) {
      match.players[playerId] = this.createRuntimePlayer(profile, match.room.seed + Object.keys(match.players).length * 7);
      match.cities[match.players[playerId]!.cityId]!.occupants.push(playerId);
    }
    this.repository.saveMatch(match);
    return {
      matchId: match.room.matchId,
      snapshot: match
    };
  }

  private createMatch(): MatchState {
    const now = Date.now();
    return this.repository.saveMatch({
      room: {
        matchId: `match-${now}`,
        phase: "running",
        startedAt: now,
        seed: now % 100000,
        bossPatrol: {
          npcId: "boss-dong-zhuo",
          currentCityId: "chang_an",
          targetCityId: "luoyang",
          nextMoveAt: now + 12000,
          path: ["chang_an", "luoyang", "xu_chang", "shouchun", "jianye", "jiangling", "hanzhong"]
        }
      },
      cities: Object.fromEntries(
        CITIES.map((city) => [
          city.id,
          {
            cityId: city.id,
            name: city.name,
            x: city.x,
            y: city.y,
            danger: city.danger,
            neighbors: city.neighbors,
            resourcePool: city.resourcePool,
            exhausted: false,
            isBlackMarket: Boolean(city.isBlackMarket),
            isExtractionPoint: Boolean(city.isExtractionPoint),
            occupants: []
          }
        ])
      ),
      players: {},
      encounters: {},
      events: []
    });
  }

  private createRuntimePlayer(profile: ReturnType<MetaService["getProfile"]>, seed: number): PlayerRuntimeState {
    return {
      playerId: profile.playerId,
      name: profile.name,
      health: 100,
      maxHealth: 100,
      cityId: this.contentService.startCityId,
      action: null,
      ambushing: false,
      inCombat: false,
      escapesRemaining: 2,
      alive: true,
      squad: this.squadService.createInitialSquad(seed),
      inventory: {
        normalGoods: [],
        tacticalItems: [{ itemId: "healing_potion", name: "血瓶", quantity: 1 }],
        stars: 0,
        carriedBookIds: [...profile.selectedBookIds],
        capacity: 10,
        blackMarketBuys: 0
      }
    };
  }

  getMatchByPlayer(playerId: string) {
    const match = this.repository.getMatchByPlayer(playerId);
    if (!match) {
      throw new NotFoundException("Match not found");
    }
    return match;
  }

  handleCommand(playerId: string, rawCommand: unknown) {
    const parsed = commandEnvelopeSchema.parse(rawCommand);
    const match = this.getMatchByPlayer(playerId);
    this.simulationService.tickMatch(match, Date.now());
    this.applyCommand(match, playerId, parsed);
    this.repository.saveMatch(match);
    this.broadcastSnapshot(match.room.matchId, match);
    return match;
  }

  private applyCommand(match: MatchState, playerId: string, command: CommandEnvelope) {
    const player = match.players[playerId];
    if (!player) {
      return;
    }
    const now = Date.now();

    switch (command.type) {
      case "cmd.match.ready":
        break;
      case "cmd.squad.rerollInitialGeneral":
        match.players[playerId] = this.squadService.rerollInitialGeneral(player, command.payload.slotIndex, now);
        break;
      case "cmd.squad.swapFormation":
        match.players[playerId] = this.squadService.swapFormation(player, command.payload);
        break;
      case "cmd.city.move": {
        const city = match.cities[player.cityId];
        if (!city.neighbors.includes(command.payload.targetCityId) || player.action) {
          break;
        }
        player.ambushing = false;
        player.action = {
          type: "moving",
          startedAt: now,
          endsAt: now + 6000,
          targetCityId: command.payload.targetCityId
        };
        break;
      }
      case "cmd.city.search.start":
        if (!player.action) {
          player.ambushing = false;
          player.action = { type: "searching", startedAt: now, nextTickAt: now + 1000 };
        }
        break;
      case "cmd.city.search.stop":
        if (player.action?.type === "searching") {
          player.action = null;
        }
        break;
      case "cmd.city.ambush.toggle": {
        player.action = null;
        player.ambushing = command.payload.enabled;
        const city = match.cities[player.cityId];
        const otherAmbusher = city.occupants.find((id) => id !== playerId && match.players[id]?.ambushing);
        if (command.payload.enabled && otherAmbusher) {
          const encounter = this.encounterService.createEncounter(match, playerId, otherAmbusher, "double_ambush", now);
          match.encounters[encounter.encounterId] = encounter;
          player.pendingEncounterId = encounter.encounterId;
          match.players[otherAmbusher]!.pendingEncounterId = encounter.encounterId;
        }
        break;
      }
      case "cmd.item.use":
        match.players[playerId] = this.inventoryService.useItem(player, command.payload.itemId);
        break;
      case "cmd.star.use":
        match.players[playerId] = this.squadService.useStar(player, command.payload, now);
        break;
      case "cmd.market.buyStar": {
        const city = match.cities[player.cityId];
        if (!city.isBlackMarket) {
          break;
        }
        const price = this.economyService.getNextStarPrice(player.inventory.blackMarketBuys);
        const result = this.inventoryService.buyStarWithGoods(player, price);
        match.players[playerId] = result.player;
        break;
      }
      case "cmd.encounter.respond":
        this.resolveEncounterDecision(match, playerId, command.payload.encounterId, command.payload.decision, now);
        break;
      case "cmd.loot.choose":
        this.applyLootChoice(match, playerId, command.payload.encounterId, command.payload.choice, now);
        break;
      case "cmd.extract.start": {
        const city = match.cities[player.cityId];
        if (this.extractionService.canExtract(player, city.isExtractionPoint)) {
          player.action = { type: "extracting", startedAt: now, endsAt: now + 8000 };
        }
        break;
      }
      case "cmd.extract.cancel":
        if (player.action?.type === "extracting") {
          player.action = null;
        }
        break;
      case "cmd.match.forceQuit":
        this.forceQuit(playerId);
        break;
    }
  }

  private resolveEncounterDecision(
    match: MatchState,
    playerId: string,
    encounterId: string,
    decision: "fight" | "flee",
    seed: number
  ) {
    const encounter = match.encounters[encounterId];
    if (!encounter || encounter.status !== "warning") {
      return;
    }
    const [attackerId] = encounter.attackers;
    const [defenderId] = encounter.defenders;
    const defender = match.players[defenderId!];

    if (decision === "flee" && defender && defender.playerId === playerId && defender.escapesRemaining > 0) {
      const result = this.inventoryService.dropGoodsOnEscape(defender);
      match.players[playerId] = result.player;
      encounter.status = "resolved";
      defender.pendingEncounterId = undefined;
      match.players[attackerId!]!.pendingEncounterId = undefined;
      return;
    }

    const result = this.combatService.resolveMatchCombat(match, attackerId!, defenderId!, seed);
    const winner = match.players[result.winnerPlayerId]!;
    const loser = match.players[result.loserPlayerId]!;
    winner.health = result.remainingHealth[result.winnerPlayerId] ?? winner.health;
    loser.health = result.remainingHealth[result.loserPlayerId] ?? loser.health;
    winner.inCombat = false;
    loser.inCombat = false;
    winner.pendingEncounterId = undefined;
    loser.pendingEncounterId = undefined;
    encounter.status = "loot_pending";
    encounter.lootWinnerId = result.winnerPlayerId;
    encounter.lootLoserId = result.loserPlayerId;
    winner.pendingLootEncounterId = encounter.encounterId;

    if (loser.health <= 0) {
      const death = this.extractionService.settleDeath(match, loser.playerId);
      if (death.droppedBookId) {
        winner.inventory.carriedBookIds = [...new Set([...winner.inventory.carriedBookIds, death.droppedBookId])];
        this.metaService.settleMatch(loser.playerId, 0, death.droppedBookId);
      }
    }
  }

  private applyLootChoice(
    match: MatchState,
    playerId: string,
    encounterId: string,
    choice: "general" | "goods",
    seed: number
  ) {
    const encounter = match.encounters[encounterId];
    if (!encounter || encounter.status !== "loot_pending" || encounter.lootWinnerId !== playerId || !encounter.lootLoserId) {
      return;
    }
    if (choice === "general") {
      this.squadService.stealGeneral(match, playerId, encounter.lootLoserId, seed);
    } else {
      this.inventoryService.lootGoods(match, playerId, encounter.lootLoserId);
    }
    match.players[playerId]!.pendingLootEncounterId = undefined;
    encounter.status = "resolved";
  }

  forceQuit(playerId: string) {
    const match = this.repository.getMatchByPlayer(playerId);
    if (!match) {
      return;
    }
    this.extractionService.settleForceQuit(match, playerId);
    const player = match.players[playerId];
    if (player) {
      const city = match.cities[player.cityId];
      if (city) {
        city.occupants = city.occupants.filter((id) => id !== playerId);
      }
      delete match.players[playerId];
    }
    this.repository.clearPlayerMatch(playerId);
    this.repository.saveMatch(match);
  }

  tickAll(now: number) {
    for (const match of this.repository.listMatches()) {
      const events = this.simulationService.tickMatch(match, now);

      for (const event of events) {
        if (event.type === "evt.extract.completed") {
          const playerId = event.payload.playerId as string;
          const settlement = this.extractionService.settleExtraction(match, playerId);
          this.metaService.settleMatch(playerId, settlement.goldDelta);
        }
      }

      this.repository.saveMatch(match);
      this.broadcastDeltas(match.room.matchId, match, events);
    }
  }

  private broadcastSnapshot(matchId: string, match: MatchState) {
    this.broadcaster?.(matchId, {
      type: "evt.room.snapshot",
      payload: match
    });
  }

  private broadcastDeltas(matchId: string, match: MatchState, events: MatchEvent[]) {
    if (events.length === 0) {
      return;
    }
    this.broadcaster?.(matchId, {
      type: "evt.room.delta",
      payload: {
        events,
        match
      }
    });
  }
}
