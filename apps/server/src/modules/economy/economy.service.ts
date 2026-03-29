import { Injectable } from "@nestjs/common";
import { calculateBlackMarketStarPrice } from "@sdc/shared";
import { ContentService } from "../content/content.service";

@Injectable()
export class EconomyService {
  constructor(private readonly contentService: ContentService) {}

  getNextStarPrice(buyCount: number) {
    return calculateBlackMarketStarPrice(buyCount, this.contentService.priceCurve);
  }
}
