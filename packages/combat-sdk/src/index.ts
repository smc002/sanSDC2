import type { BookConfig, GeneralInstance } from "@sdc/shared";
import { estimateGeneralPower } from "@sdc/shared";

export interface CombatSide {
  playerId: string;
  health: number;
  books: Pick<BookConfig, "id" | "name" | "powerBonus">[];
  generals: Array<GeneralInstance | null>;
}

export interface CombatRequest {
  seed: number;
  attackers: CombatSide;
  defenders: CombatSide;
}

export interface CombatLogEntry {
  atMs: number;
  text: string;
}

export interface CombatResult {
  winnerPlayerId: string;
  loserPlayerId: string;
  remainingHealth: Record<string, number>;
  logs: CombatLogEntry[];
}

export interface CombatAdapter {
  resolve(request: CombatRequest): CombatResult;
}

function evaluateSide(side: CombatSide): number {
  const squadPower = side.generals
    .filter((general): general is GeneralInstance => Boolean(general))
    .reduce((sum, general) => sum + estimateGeneralPower(general), 0);
  return squadPower + side.books.reduce((sum, book) => sum + book.powerBonus, 0) + side.health * 1.2;
}

export class MockCombatAdapter implements CombatAdapter {
  resolve(request: CombatRequest): CombatResult {
    const attackPower = evaluateSide(request.attackers) + (request.seed % 17);
    const defendPower = evaluateSide(request.defenders) + ((request.seed * 3) % 17);
    const winner = attackPower >= defendPower ? request.attackers : request.defenders;
    const loser = winner.playerId === request.attackers.playerId ? request.defenders : request.attackers;
    const gap = Math.abs(attackPower - defendPower);

    return {
      winnerPlayerId: winner.playerId,
      loserPlayerId: loser.playerId,
      remainingHealth: {
        [winner.playerId]: Math.max(8, Math.round(winner.health - gap * 0.08)),
        [loser.playerId]: Math.max(0, Math.round(loser.health - Math.max(35, gap * 0.22 + 35))),
      },
      logs: [
        { atMs: 0, text: `${winner.playerId} 与 ${loser.playerId} 进入战斗。` },
        { atMs: 800, text: "双方前排完成第一轮交锋，战线开始倾斜。" },
        { atMs: 1600, text: `${winner.playerId} 取得优势并压制对手。` },
        { atMs: 2300, text: `${loser.playerId} 被击溃，战斗结束。` }
      ]
    };
  }
}
