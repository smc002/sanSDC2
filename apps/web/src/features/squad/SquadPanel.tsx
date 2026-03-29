"use client";

import { useDemoStore, useViewer } from "../../shared/store/demo-store";

export function SquadPanel() {
  const viewer = useViewer();
  const useStar = useDemoStore((state) => state.useStar);

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>编队</h2>
        <button className="ghostButton" onClick={useStar}>
          使用将星 ({viewer.inventory.stars})
        </button>
      </div>
      <div className="formationGrid">
        {viewer.squad.deployedSlots.map((general, index) => (
          <div key={index} className="generalSlot">
            {general ? (
              <>
                <strong>{general.name}</strong>
                <span>
                  {general.faction.toUpperCase()} / {general.role}
                </span>
                <span>
                  攻 {general.attack} 速 {general.speed} 特 {general.tactic}
                </span>
                <small>{general.skill}</small>
                <em>{general.stars} 星</em>
              </>
            ) : (
              <span className="muted">空槽位</span>
            )}
          </div>
        ))}
      </div>
      {viewer.squad.bench.length > 0 ? (
        <div className="benchRow">
          {viewer.squad.bench.map((general) => (
            <div key={general.instanceId} className="benchCard">
              {general.name} · {general.stars}星
            </div>
          ))}
        </div>
      ) : (
        <p className="muted">当前没有备战席武将。</p>
      )}
    </section>
  );
}
