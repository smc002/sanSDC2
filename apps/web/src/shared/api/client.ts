const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`API ${path} failed with ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export const apiClient = {
  guestLogin: () => request<{ playerId: string; name: string }>("/auth/guest", { method: "POST" }),
  getProfile: (playerId: string) => request("/meta/profile", { headers: { "x-player-id": playerId } }),
  previewLoadout: (playerId: string, selectedBookIds: string[]) =>
    request("/meta/loadout/preview", {
      method: "POST",
      headers: { "x-player-id": playerId },
      body: JSON.stringify({ selectedBookIds })
    }),
  joinMatch: (playerId: string) =>
    request("/match/join", {
      method: "POST",
      headers: { "x-player-id": playerId }
    })
};
