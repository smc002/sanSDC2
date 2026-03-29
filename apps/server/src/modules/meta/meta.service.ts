import { Injectable, NotFoundException } from "@nestjs/common";
import { calculateLoadoutEntryCost, type LoadoutPreview } from "@sdc/shared";
import { DemoRepository } from "../../infra/db/demo.repository";
import { ContentService } from "../content/content.service";

@Injectable()
export class MetaService {
  constructor(
    private readonly repository: DemoRepository,
    private readonly contentService: ContentService
  ) {}

  getProfile(playerId: string) {
    const profile = this.repository.getProfile(playerId);
    if (!profile) {
      throw new NotFoundException("Profile not found");
    }
    return profile;
  }

  getBooks(playerId: string) {
    const profile = this.getProfile(playerId);
    return this.contentService.books.filter((book) => profile.ownedBookIds.includes(book.id));
  }

  previewLoadout(playerId: string, selectedBookIds: string[]): LoadoutPreview {
    const profile = this.getProfile(playerId);
    const entryCost = calculateLoadoutEntryCost(selectedBookIds, this.contentService.priceCurve);
    return {
      selectedBookIds,
      entryCost,
      remainingGold: Math.max(0, profile.gold - entryCost)
    };
  }

  commitLoadout(playerId: string, selectedBookIds: string[]) {
    const profile = this.getProfile(playerId);
    const preview = this.previewLoadout(playerId, selectedBookIds);
    profile.selectedBookIds = selectedBookIds;
    profile.gold = preview.remainingGold;
    this.repository.saveProfile(profile);
    return { profile, preview };
  }

  settleMatch(playerId: string, goldDelta: number, droppedBookId?: string) {
    const profile = this.getProfile(playerId);
    profile.gold += goldDelta;
    if (droppedBookId) {
      profile.ownedBookIds = profile.ownedBookIds.filter((id) => id !== droppedBookId);
      profile.selectedBookIds = profile.selectedBookIds.filter((id) => id !== droppedBookId);
    }
    this.repository.saveProfile(profile);
    return profile;
  }
}
