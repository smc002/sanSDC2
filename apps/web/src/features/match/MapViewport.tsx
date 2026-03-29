"use client";

import { useMemo } from "react";
import { getActionLabel, getCityDangerLabel } from "../../entities/view-models";
import { useDemoStore, useViewer } from "../../shared/store/demo-store";

export function MapViewport() {
  const match = useDemoStore((state) => state.match);
  const moveToCity = useDemoStore((state) => state.moveToCity);
  const viewer = useViewer();

  const edges = useMemo(() => {
    const visited = new Set<string>();
    return Object.values(match.cities).flatMap((city) =>
      city.neighbors
        .filter((neighborId) => {
          const key = [city.cityId, neighborId].sort().join("-");
          if (visited.has(key)) {
            return false;
          }
          visited.add(key);
          return true;
        })
        .map((neighborId) => ({ from: city, to: match.cities[neighborId]! }))
    );
  }, [match.cities]);

  return (
    <section className="panel mapPanel">
      <div className="panelHeader">
        <h2>大地图</h2>
        <span>当前状态：{getActionLabel(viewer)}</span>
      </div>
      <svg viewBox="0 0 760 620" className="mapCanvas">
        {edges.map((edge) => (
          <line
            key={`${edge.from.cityId}-${edge.to.cityId}`}
            x1={edge.from.x}
            y1={edge.from.y}
            x2={edge.to.x}
            y2={edge.to.y}
            className="mapEdge"
          />
        ))}
        {Object.values(match.cities).map((city) => {
          const active = city.cityId === viewer.cityId;
          const isNeighbor = match.cities[viewer.cityId]!.neighbors.includes(city.cityId);
          return (
            <g key={city.cityId} onClick={() => isNeighbor && moveToCity(city.cityId)} className="mapNodeGroup">
              <circle cx={city.x} cy={city.y} r={active ? 22 : 18} className={`mapNode danger-${city.danger} ${active ? "active" : ""}`} />
              <text x={city.x} y={city.y - 28} textAnchor="middle" className="mapLabel">
                {city.name}
              </text>
              <text x={city.x} y={city.y + 34} textAnchor="middle" className="mapMeta">
                {getCityDangerLabel(city.danger)}
                {city.isBlackMarket ? " / 黑市" : ""}
                {city.isExtractionPoint ? " / 撤离" : ""}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mapLegend">
        <span>董卓巡逻：{match.room.bossPatrol.currentCityId} → {match.room.bossPatrol.targetCityId}</span>
      </div>
    </section>
  );
}
