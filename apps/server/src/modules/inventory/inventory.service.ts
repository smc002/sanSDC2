import { Injectable } from "@nestjs/common";
import type { GoodStack, MatchState, PlayerRuntimeState, TacticalItemStack } from "@sdc/shared";
import { addGoodsStack, consumeGoodsValue, ensureInventoryCapacity, resolveSearchLoot, totalGoodsValue } from "@sdc/shared";

@Injectable()
export class InventoryService {
  applySearchTick(player: PlayerRuntimeState, danger: 1 | 2 | 3, remainingPool: number, seed: number) {
    const loot = resolveSearchLoot(danger, remainingPool, seed);
    let inventory = player.inventory;
    let dropped: GoodStack | undefined;

    if (loot.goodsAdded) {
      inventory = addGoodsStack(inventory, loot.goodsAdded);
    }
    if (loot.tacticalItem) {
      const tacticalItems = [...inventory.tacticalItems];
      const existing = tacticalItems.find((item) => item.itemId === loot.tacticalItem!.itemId);
      if (existing) {
        existing.quantity += loot.tacticalItem.quantity;
      } else {
        tacticalItems.push(loot.tacticalItem);
      }
      inventory = { ...inventory, tacticalItems };
    }
    if (loot.starDelta) {
      inventory = { ...inventory, stars: inventory.stars + loot.starDelta };
    }

    const capacityResult = ensureInventoryCapacity(inventory);
    inventory = capacityResult.inventory;
    dropped = capacityResult.dropped;

    return {
      player: { ...player, inventory },
      loot,
      dropped
    };
  }

  getInventoryValue(player: PlayerRuntimeState): number {
    return totalGoodsValue(player.inventory.normalGoods);
  }

  buyStarWithGoods(player: PlayerRuntimeState, price: number): { player: PlayerRuntimeState; success: boolean } {
    const affordable = totalGoodsValue(player.inventory.normalGoods) >= price;
    if (!affordable) {
      return { player, success: false };
    }
    const payment = consumeGoodsValue(player.inventory, price);
    return {
      success: payment.spentValue >= price,
      player: {
        ...player,
        inventory: {
          ...payment.inventory,
          stars: payment.inventory.stars + 1,
          blackMarketBuys: payment.inventory.blackMarketBuys + 1
        }
      }
    };
  }

  dropGoodsOnEscape(player: PlayerRuntimeState): { player: PlayerRuntimeState; dropped?: GoodStack } {
    const firstStack = player.inventory.normalGoods[0];
    if (!firstStack) {
      return {
        player: {
          ...player,
          escapesRemaining: Math.max(0, player.escapesRemaining - 1)
        }
      };
    }
    const dropCount = Math.max(1, Math.ceil(firstStack.quantity / 2));
    return {
      player: {
        ...player,
        escapesRemaining: Math.max(0, player.escapesRemaining - 1),
        inventory: {
          ...player.inventory,
          normalGoods: player.inventory.normalGoods
            .map((stack) =>
              stack.itemId === firstStack.itemId ? { ...stack, quantity: stack.quantity - dropCount } : stack
            )
            .filter((stack) => stack.quantity > 0)
        }
      },
      dropped: {
        itemId: firstStack.itemId,
        name: firstStack.name,
        quantity: dropCount,
        unitValue: firstStack.unitValue
      }
    };
  }

  useItem(player: PlayerRuntimeState, itemId: string): PlayerRuntimeState {
    const stack = player.inventory.tacticalItems.find((item) => item.itemId === itemId);
    if (!stack || stack.quantity <= 0) {
      return player;
    }

    const tacticalItems: TacticalItemStack[] = player.inventory.tacticalItems
      .map((item) => (item.itemId === itemId ? { ...item, quantity: item.quantity - 1 } : item))
      .filter((item) => item.quantity > 0);

    if (itemId === "healing_potion" && !player.inCombat) {
      return {
        ...player,
        health: player.maxHealth,
        inventory: { ...player.inventory, tacticalItems }
      };
    }

    return {
      ...player,
      inventory: { ...player.inventory, tacticalItems }
    };
  }

  lootGoods(match: MatchState, winnerId: string, loserId: string) {
    const winner = match.players[winnerId];
    const loser = match.players[loserId];
    if (!winner || !loser) {
      return match;
    }
    const stack = loser.inventory.normalGoods[0];
    if (!stack) {
      return match;
    }
    const stolen = { ...stack, quantity: Math.max(1, Math.ceil(stack.quantity / 2)) };
    loser.inventory.normalGoods = loser.inventory.normalGoods
      .map((goods) => (goods.itemId === stack.itemId ? { ...goods, quantity: goods.quantity - stolen.quantity } : goods))
      .filter((goods) => goods.quantity > 0);
    winner.inventory = addGoodsStack(winner.inventory, stolen);
    return match;
  }
}
