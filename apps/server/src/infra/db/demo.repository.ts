import { Injectable } from "@nestjs/common";
import type { MatchState, ProfileState } from "@sdc/shared";

@Injectable()
export class DemoRepository {
  private readonly profiles = new Map<string, ProfileState>();
  private readonly matches = new Map<string, MatchState>();
  private readonly playerMatchIndex = new Map<string, string>();

  saveProfile(profile: ProfileState): ProfileState {
    this.profiles.set(profile.playerId, profile);
    return profile;
  }

  getProfile(playerId: string): ProfileState | undefined {
    return this.profiles.get(playerId);
  }

  saveMatch(match: MatchState): MatchState {
    this.matches.set(match.room.matchId, match);
    for (const playerId of Object.keys(match.players)) {
      this.playerMatchIndex.set(playerId, match.room.matchId);
    }
    return match;
  }

  getMatch(matchId: string): MatchState | undefined {
    return this.matches.get(matchId);
  }

  listMatches(): MatchState[] {
    return [...this.matches.values()];
  }

  getMatchByPlayer(playerId: string): MatchState | undefined {
    const matchId = this.playerMatchIndex.get(playerId);
    return matchId ? this.matches.get(matchId) : undefined;
  }

  clearPlayerMatch(playerId: string): void {
    this.playerMatchIndex.delete(playerId);
  }
}
