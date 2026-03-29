import { describe, expect, it } from "vitest";
import {
  addGeneralToSquad,
  calculateBlackMarketStarPrice,
  calculateLoadoutEntryCost,
  ensureInventoryCapacity,
  instantiateGeneral
} from "./rules";

describe("shared rules", () => {
  it("calculates loadout entry cost by bracket", () => {
    expect(calculateLoadoutEntryCost(["a"])).toBe(100);
    expect(calculateLoadoutEntryCost(["a", "b"])).toBe(350);
    expect(calculateLoadoutEntryCost(["a", "b", "c"])).toBe(950);
  });

  it("upgrades duplicate generals up to next star", () => {
    const general = {
      id: "cao_cao",
      name: "曹操",
      faction: "wei" as const,
      role: "strategist" as const,
      attack: 78,
      speed: 72,
      tactic: 90,
      skill: "统御魏将时为全队提供稳定增幅，残局能力突出。"
    };
    const base = instantiateGeneral(general, "initial", 1);
    const duplicate = instantiateGeneral(general, "star", 2);
    const squad = addGeneralToSquad(
      {
        deployedSlots: [base, null, null, null, null],
        bench: []
      },
      duplicate
    );

    expect(squad.deployedSlots[0]?.stars).toBe(2);
    expect(squad.deployedSlots[0]?.attack).toBeGreaterThan(base.attack);
  });

  it("drops the lowest value normal goods on overflow", () => {
    const result = ensureInventoryCapacity({
      normalGoods: [
        { itemId: "cloth", name: "布匹", quantity: 2, unitValue: 20 },
        { itemId: "jade", name: "和田玉", quantity: 1, unitValue: 90 }
      ],
      tacticalItems: [],
      stars: 0,
      carriedBookIds: [],
      capacity: 2,
      blackMarketBuys: 0
    });

    expect(result.dropped?.itemId).toBe("cloth");
  });

  it("raises black market price exponentially", () => {
    expect(calculateBlackMarketStarPrice(0)).toBe(80);
    expect(calculateBlackMarketStarPrice(1)).toBeGreaterThan(80);
    expect(calculateBlackMarketStarPrice(2)).toBeGreaterThan(calculateBlackMarketStarPrice(1));
  });
});
