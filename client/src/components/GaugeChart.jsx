import React, { useMemo } from "react";
import { Doughnut } from "react-chartjs-2";

function colorFor(value) {
  if (value >= 80) return "#4CAF50";   
  if (value >= 50) return "#FF9800";   
  return "#FF4D4F";                    
}

export default function Gauge({ value = 0, label = "", height = 180 }) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  const fg = colorFor(safe);

  const data = useMemo(() => ({
    labels: ["Completed", "Remaining"],
    datasets: [
      {
        data: [safe, 100 - safe],
        backgroundColor: [fg, "#E5E7EB"],
        borderWidth: 0,
        circumference: 180,
        rotation: -90,
        cutout: "75%",
      },
    ],
  }), [safe, fg]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
  };

  return (
    <div style={{ position: "relative", width: "100%", height }}>
      <Doughnut data={data} options={options} />
      <div style={{
        position: "absolute", inset: 0, display: "flex",
        alignItems: "center", justifyContent: "center", flexDirection: "column",
        pointerEvents: "none"
      }}>
        <div style={{ fontSize: 28, fontWeight: 700 }}>{safe}%</div>
        <div style={{ fontSize: 12, opacity: 0.7 }}>{label}</div>
      </div>
    </div>
  );
}
