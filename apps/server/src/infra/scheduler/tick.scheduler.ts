import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { RoomService } from "../../modules/room/room.service";

@Injectable()
export class TickScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TickScheduler.name);
  private interval?: NodeJS.Timeout;

  constructor(private readonly roomService: RoomService) {}

  onModuleInit(): void {
    this.interval = setInterval(() => {
      this.roomService.tickAll(Date.now());
    }, 1000);
    this.logger.log("Tick scheduler started");
  }

  onModuleDestroy(): void {
    if (this.interval) {
      clearInterval(this.interval);
    }
  }
}
