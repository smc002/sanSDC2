import { Module } from "@nestjs/common";
import { AuthController } from "./modules/auth/auth.controller";
import { AuthService } from "./modules/auth/auth.service";
import { MetaController } from "./modules/meta/meta.controller";
import { MetaService } from "./modules/meta/meta.service";
import { ContentService } from "./modules/content/content.service";
import { MatchmakingController } from "./modules/matchmaking/matchmaking.controller";
import { MatchmakingService } from "./modules/matchmaking/matchmaking.service";
import { RoomGateway } from "./modules/room/room.gateway";
import { RoomService } from "./modules/room/room.service";
import { SimulationService } from "./modules/simulation/simulation.service";
import { SquadService } from "./modules/squad/squad.service";
import { InventoryService } from "./modules/inventory/inventory.service";
import { EconomyService } from "./modules/economy/economy.service";
import { EncounterService } from "./modules/encounter/encounter.service";
import { ExtractionService } from "./modules/extraction/extraction.service";
import { CombatService } from "./modules/combat/combat.service";
import { DemoRepository } from "./infra/db/demo.repository";
import { TickScheduler } from "./infra/scheduler/tick.scheduler";

@Module({
  controllers: [AuthController, MetaController, MatchmakingController],
  providers: [
    DemoRepository,
    TickScheduler,
    AuthService,
    MetaService,
    ContentService,
    MatchmakingService,
    RoomService,
    RoomGateway,
    SimulationService,
    SquadService,
    InventoryService,
    EconomyService,
    EncounterService,
    ExtractionService,
    CombatService
  ]
})
export class AppModule {}
