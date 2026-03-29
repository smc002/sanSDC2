"use client";

import { BOOKS } from "@sdc/content";
import { calculateLoadoutEntryCost } from "@sdc/shared";
import { useDemoStore } from "../../shared/store/demo-store";

export function ShelterPanel() {
  const profile = useDemoStore((state) => state.profile);
  const toggleBook = useDemoStore((state) => state.toggleBook);
  const commitLoadout = useDemoStore((state) => state.commitLoadout);
  const cost = calculateLoadoutEntryCost(profile.selectedBookIds);

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>安全屋</h2>
        <span>{profile.gold} 金</span>
      </div>
      <p className="muted">局外兵书 0-3 本入局，费用递增，死亡会掉落 1 本。</p>
      <div className="bookGrid">
        {BOOKS.map((book) => {
          const active = profile.selectedBookIds.includes(book.id);
          return (
            <button key={book.id} className={`bookCard ${active ? "active" : ""}`} onClick={() => toggleBook(book.id)}>
              <strong>{book.name}</strong>
              <span>{book.description}</span>
            </button>
          );
        })}
      </div>
      <div className="inlineStats">
        <span>已选 {profile.selectedBookIds.length} / 3</span>
        <span>入局费 {cost}</span>
      </div>
      <button className="primaryButton" onClick={commitLoadout}>
        确认战备
      </button>
    </section>
  );
}
