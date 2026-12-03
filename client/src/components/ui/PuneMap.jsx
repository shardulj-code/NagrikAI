import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

const PIN_COLORS = {
  HIGH: '#c94a38',
  RESOLVED: '#1b7f79',
  OPEN: '#d48b1b',
};

function getPinColor(report) {
  if (report.status === 'RESOLVED' || report.status === 'VERIFIED') return PIN_COLORS.RESOLVED;
  if (report.severity === 'HIGH') return PIN_COLORS.HIGH;
  return PIN_COLORS.OPEN;
}

export function PuneMap({
  reports = [],
  center = [18.5246, 73.8414],
  zoom = 13,
  heightClass = 'h-64',
  heatmap = false,
  selectedId = null,
  onSelectReport,
  interactive = true,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: interactive,
      dragging: interactive,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    const primaryTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    }).addTo(map);

    let fallbackAdded = false;
    primaryTiles.on('tileerror', () => {
      if (fallbackAdded || !mapRef.current) return;
      fallbackAdded = true;
      map.removeLayer(primaryTiles);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);
    });

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView(center, zoom, { animate: true });
  }, [center[0], center[1], zoom]);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    reports.forEach((report) => {
      const lat = report.coordinates?.lat || 18.5284;
      const lng = report.coordinates?.lng || 73.8414;
      const color = getPinColor(report);
      const isSelected = selectedId && report.reportId === selectedId;

      if (heatmap) {
        L.circle([lat, lng], {
          radius: report.severity === 'HIGH' ? 520 : 340,
          color: 'transparent',
          fillColor: color,
          fillOpacity: 0.25,
        }).addTo(group);
      }

      const icon = L.divIcon({
        className: 'nagrik-map-pin',
        html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);cursor:pointer;">
          <div style="width:${isSelected ? 32 : 26}px;height:${isSelected ? 32 : 26}px;border-radius:9999px;background:${color};border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:700;">●</div>
          <span style="margin-top:3px;background:#fffdf8;color:#1e2229;border:1px solid #dfd8c8;border-radius:4px;padding:1px 6px;font-size:10px;font-weight:600;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.12);">${
            report.locality || 'Pune'
          }</span>
        </div>`,
        iconSize: [0, 0],
      });

      const marker = L.marker([lat, lng], { icon }).addTo(group);
      marker.bindPopup(
        `<div style="font-family:Inter,sans-serif;min-width:160px;">
          <div style="font-size:11px;color:#6b675c;font-family:monospace;">${report.reportId}</div>
          <div style="font-weight:600;font-size:13px;margin:2px 0;">${report.title}</div>
          <div style="font-size:11px;color:#555;">${report.locality} · ${report.severity}</div>
        </div>`
      );
      marker.on('click', () => {
        if (onSelectReport) onSelectReport(report);
      });
    });
  }, [reports, heatmap, selectedId]);

  const fallbackGridStyle = {
    backgroundColor: '#e7e4d8',
    backgroundImage:
      'linear-gradient(to right, rgba(180, 174, 156, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(180, 174, 156, 0.25) 1px, transparent 1px), linear-gradient(135deg, transparent 48%, rgba(212, 189, 130, 0.35) 49%, rgba(212, 189, 130, 0.35) 51%, transparent 52%)',
    backgroundSize: '36px 36px, 36px 36px, 160px 160px',
  };

  return (
    <div
      ref={containerRef}
      style={fallbackGridStyle}
      className={`w-full overflow-hidden rounded-lg border border-border ${heightClass}`}
    />
  );
}
