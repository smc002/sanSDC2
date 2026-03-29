"use client";

import { getInventoryGoldEstimate } from "../../entities/view-models";
import { useDemoStore, useViewer } from "../../shared/store/demo-store";

export function SettlementPanel() {
  const viewer = useViewer();
  const startExtraction = useDemoStore((state) => state.startExtraction);
  const toggleAmbush = useDemoStore((state) => state.toggleAmbush);

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>撤离与结算</h2>
        <span>当前估值 {getInventoryGoldEstimate(viewer)}</span>
      </div>
      <div className="actionRow">
        <button className="primaryButton" onClick={startExtraction}>
          发起撤离
        </button>
        <button className="ghostButton" onClick={toggleAmbush}>
          {viewer.ambushing ? "取消蹲守" : "进入蹲守"}
        </button>
      </div>
      {viewer.settlement ? (
        <div className="settlementCard">
          <strong>{viewer.settlement.outcome === "extracted" ? "撤离成功" : "本局结束"}</strong>
          <p>{viewer.settlement.summary}</p>
          <span>金币变化：{viewer.settlement.exportedGold}</span>
        </div>
      ) : (
        <p className="muted">前往带有“撤离”标识的城池后可完成离场结算。</p>
      )}
    </section>
  );
}
