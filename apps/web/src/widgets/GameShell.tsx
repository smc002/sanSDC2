"use client";

import { getInventoryGoldEstimate } from "../entities/view-models";
import { EncounterPanel } from "../features/encounter/EncounterPanel";
import { SettlementPanel } from "../features/extraction/SettlementPanel";
import { InventoryPanel } from "../features/inventory/InventoryPanel";
import { MapViewport } from "../features/match/MapViewport";
import { ShelterPanel } from "../features/shelter/ShelterPanel";
import { SquadPanel } from "../features/squad/SquadPanel";
import { useDemoStore, useViewer } from "../shared/store/demo-store";

export function GameShell() {
  const viewer = useViewer();
  const logs = useDemoStore((state) => state.logs);

  return (
    <main className="shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Sanguo Extraction Demo</p>
          <h1>三国搜打撤核心系统演示</h1>
          <p className="heroText">
            这一版先把局外兵书、局内地图探索、将星编队、简化遭遇与撤离结算整合成一条完整体验链路。
          </p>
        </div>
        <div className="statusRibbon">
          <span>血量 {viewer.health}</span>
          <span>兵书 {viewer.inventory.carriedBookIds.length}</span>
          <span>物资估值 {getInventoryGoldEstimate(viewer)}</span>
        </div>
      </section>

      <div className="dashboard">
        <div className="leftColumn">
          <ShelterPanel />
          <SettlementPanel />
        </div>
        <div className="centerColumn">
          <MapViewport />
          <EncounterPanel />
        </div>
        <div className="rightColumn">
          <SquadPanel />
          <InventoryPanel />
        </div>
      </div>

      <section className="panel">
        <div className="panelHeader">
          <h2>局内事件</h2>
          <span>最近 8 条</span>
        </div>
        <div className="logList">
          {logs.map((log, index) => (
            <div key={`${log}-${index}`} className="logRow">
              {log}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
