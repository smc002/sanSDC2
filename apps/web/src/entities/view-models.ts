import type { MatchState, PlayerRuntimeState } from "@sdc/shared";
import { totalGoodsValue } from "@sdc/shared";

export function getViewer(match: MatchState, viewerId: string): PlayerRuntimeState {
  return match.players[viewerId]!;
}

export function getInventoryGoldEstimate(player: PlayerRuntimeState) {
  return totalGoodsValue(player.inventory.normalGoods);
}

export function getCityDangerLabel(danger: 1 | 2 | 3) {
  return danger === 3 ? "高危" : danger === 2 ? "中危" : "低危";
}

export function getActionLabel(player: PlayerRuntimeState) {
  if (!player.action) {
    return player.ambushing ? "蹲守中" : "待命";
  }
  return (
    {
      moving: "行军中",
      searching: "搜索中",
      extracting: "撤离中"
    }[player.action.type] ?? "待命"
  );
}
