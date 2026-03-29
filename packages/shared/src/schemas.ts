import { z } from "zod";
import { factionSchema, roleSchema } from "./protocol";

export const generalConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  faction: factionSchema,
  role: roleSchema,
  attack: z.number().int().positive(),
  speed: z.number().int().positive(),
  tactic: z.number().int().positive(),
  skill: z.string().min(10).max(80),
});

export const bookConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().min(10),
  entryCostBracket: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  powerBonus: z.number().int().nonnegative(),
});

export const cityConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  x: z.number(),
  y: z.number(),
  danger: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  neighbors: z.array(z.string()).min(1),
  isBlackMarket: z.boolean().optional(),
  isExtractionPoint: z.boolean().optional(),
  resourcePool: z.number().int().nonnegative(),
});
