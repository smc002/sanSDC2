"use client";

import { useDemoStore } from "../../shared/store/demo-store";

export function EncounterPanel() {
  const match = useDemoStore((state) => state.match);
  const chooseLoot = useDemoStore((state) => state.chooseLoot);

  const activeEncounter = Object.values(match.encounters).find(
    (encounter) => encounter.lootWinnerId === "demo-player" && encounter.status === "loot_pending"
  );

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>遭遇与掠夺</h2>
        <span>{activeEncounter ? "等待抉择" : "暂无待处理遭遇"}</span>
      </div>
      {activeEncounter ? (
        <>
          <p className="muted">你已在遭遇中获胜，只能在武将或普通物资里选择一项掠夺。</p>
          <div className="actionRow">
            <button className="primaryButton" onClick={() => chooseLoot("general")}>
              掠夺武将
            </button>
            <button className="ghostButton" onClick={() => chooseLoot("goods")}>
              掠夺物资
            </button>
          </div>
        </>
      ) : (
        <p className="muted">移动进入敌方城池时会在本地 Demo 中自动触发一次简化遭遇。</p>
      )}
    </section>
  );
}
