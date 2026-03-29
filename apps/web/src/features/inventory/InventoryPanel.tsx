"use client";

import { useDemoStore, useViewer } from "../../shared/store/demo-store";

export function InventoryPanel() {
  const viewer = useViewer();
  const startSearch = useDemoStore((state) => state.startSearch);
  const buyStar = useDemoStore((state) => state.buyStar);
  const useHealingPotion = useDemoStore((state) => state.useHealingPotion);

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>背包与行动</h2>
        <span>容量 {viewer.inventory.capacity}</span>
      </div>
      <div className="actionRow">
        <button className="primaryButton" onClick={startSearch}>
          搜索
        </button>
        <button className="ghostButton" onClick={buyStar}>
          黑市购星
        </button>
        <button className="ghostButton" onClick={useHealingPotion}>
          使用血瓶
        </button>
      </div>
      <div className="subPanel">
        <strong>普通物资</strong>
        {viewer.inventory.normalGoods.length > 0 ? (
          viewer.inventory.normalGoods.map((goods) => (
            <div key={`${goods.itemId}-${goods.unitValue}`} className="listRow">
              <span>{goods.name} x{goods.quantity}</span>
              <span>{goods.unitValue} / 件</span>
            </div>
          ))
        ) : (
          <p className="muted">暂无普通物资。</p>
        )}
      </div>
      <div className="subPanel">
        <strong>战术道具</strong>
        {viewer.inventory.tacticalItems.length > 0 ? (
          viewer.inventory.tacticalItems.map((item) => (
            <div key={item.itemId} className="listRow">
              <span>{item.name}</span>
              <span>x{item.quantity}</span>
            </div>
          ))
        ) : (
          <p className="muted">暂无战术道具。</p>
        )}
      </div>
    </section>
  );
}
