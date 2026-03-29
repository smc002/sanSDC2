import { z } from "zod";

export const factionSchema = z.enum(["wei", "shu", "wu", "qun"]);
export const roleSchema = z.enum(["mighty", "strategist", "support"]);

export const loadoutPreviewSchema = z.object({
  selectedBookIds: z.array(z.string()).max(3),
});

export const joinMatchSchema = z.object({
  playerId: z.string(),
});

export const reconnectMatchSchema = z.object({
  playerId: z.string(),
  matchId: z.string(),
});

export const commandEnvelopeSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("cmd.match.ready"), payload: z.object({}) }),
  z.object({
    type: z.literal("cmd.squad.rerollInitialGeneral"),
    payload: z.object({ slotIndex: z.number().int().min(0).max(4) }),
  }),
  z.object({
    type: z.literal("cmd.squad.swapFormation"),
    payload: z.object({
      fromZone: z.enum(["bench", "deployed"]),
      fromIndex: z.number().int().min(0),
      toZone: z.enum(["bench", "deployed"]),
      toIndex: z.number().int().min(0),
    }),
  }),
  z.object({
    type: z.literal("cmd.city.move"),
    payload: z.object({ targetCityId: z.string() }),
  }),
  z.object({ type: z.literal("cmd.city.search.start"), payload: z.object({}) }),
  z.object({ type: z.literal("cmd.city.search.stop"), payload: z.object({}) }),
  z.object({
    type: z.literal("cmd.city.ambush.toggle"),
    payload: z.object({ enabled: z.boolean() }),
  }),
  z.object({
    type: z.literal("cmd.item.use"),
    payload: z.object({ itemId: z.string() }),
  }),
  z.object({
    type: z.literal("cmd.star.use"),
    payload: z.object({
      faction: factionSchema.optional(),
      role: roleSchema.optional(),
    }),
  }),
  z.object({ type: z.literal("cmd.market.buyStar"), payload: z.object({}) }),
  z.object({
    type: z.literal("cmd.encounter.respond"),
    payload: z.object({
      encounterId: z.string(),
      decision: z.enum(["fight", "flee"]),
    }),
  }),
  z.object({
    type: z.literal("cmd.loot.choose"),
    payload: z.object({
      encounterId: z.string(),
      choice: z.enum(["general", "goods"]),
    }),
  }),
  z.object({ type: z.literal("cmd.extract.start"), payload: z.object({}) }),
  z.object({ type: z.literal("cmd.extract.cancel"), payload: z.object({}) }),
  z.object({ type: z.literal("cmd.match.forceQuit"), payload: z.object({}) }),
]);

export type CommandEnvelope = z.infer<typeof commandEnvelopeSchema>;
