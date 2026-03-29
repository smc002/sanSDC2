import { Injectable } from "@nestjs/common";
import { totalGoodsValue } from "@sdc/shared";
import type { MatchState, PlayerRuntimeState, ProfileState } from "@sdc/shared";

@Injectable()
export class ExtractionService {
  canExtract(player: PlayerRuntimeState, isExtractionPoint: boolean) {
    return player.alive && !player.inCombat && isExtractionPoint;
  }

  settleExtraction(match: MatchState, playerId: string) {
    const player = match.players[playerId];
    if (!player) {
      return { match, goldDelta: 0 };
    }
    const goldDelta = totalGoodsValue(player.inventory.normalGoods);
    player.settlement = {
      outcome: "extracted",
      exportedGold: goldDelta,
      summary: "安全撤离，普通物资已折算为局外金币。"
    };
    player.inventory.normalGoods = [];
    player.inventory.stars = 0;
    player.squad = { deployedSlots: [null, null, null, null, null], bench: [] };
    player.action = null;
    return { match, goldDelta };
  }

  settleDeath(match: MatchState, playerId: string) {
    const player = match.players[playerId];
    if (!player) {
      return { match, droppedBookId: undefined as string | undefined };
    }
    const droppedBookId = player.inventory.carriedBookIds[0];
    player.alive = false;
    player.health = 0;
    player.inventory.normalGoods = [];
    player.inventory.tacticalItems = [];
    player.inventory.stars = 0;
    player.squad = { deployedSlots: [null, null, null, null, null], bench: [] };
    player.settlement = {
      outcome: "dead",
      exportedGold: 0,
      droppedBookId,
      summary: "战败身亡，局内资产全部损失。"
    };
    if (droppedBookId) {
      player.inventory.carriedBookIds = player.inventory.carriedBookIds.filter((id) => id !== droppedBookId);
    }
    return { match, droppedBookId };
  }

  settleForceQuit(match: MatchState, playerId: string) {
    const player = match.players[playerId];
    if (!player) {
      return match;
    }
    player.inventory.normalGoods = [];
    player.inventory.tacticalItems = [];
    player.inventory.stars = 0;
    player.action = null;
    player.settlement = {
      outcome: "quit",
      exportedGold: 0,
      summary: "主动放弃所有物资并退出战局。"
    };
    return match;
  }

  persistSettlement(profile: ProfileState, player: PlayerRuntimeState) {
    profile.gold += player.settlement?.exportedGold ?? 0;
    return profile;
  }
}
