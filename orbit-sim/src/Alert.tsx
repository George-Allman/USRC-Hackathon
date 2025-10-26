import React from "react";
import { useState } from "react";
import { Satellite } from "./Satellite";

export interface Alert {
  id: number;
  severity: "Low" | "Moderate" | "High";
  timestamp: string;
  title: string
  action: string
}

interface AlertCardProps {
  alert: Alert;
onClick?: () => void;

}

const AlertCard: React.FC<AlertCardProps> = ({ alert, onClick}) => {
  const [expanded, setExpanded] = useState(false);

  const backgroundColor =
    alert.severity === "High"
      ? "#ff4444"
      : alert.severity === "Moderate"
      ? "#ffaa33"
      : "#44cc44";

  return (
    <div
      style={{
        backgroundColor: "#272836ff",
        color: "white",
        borderRadius: "10px",
        padding: "14px",
        textAlign: "left",
        boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
        transition: "all 0.3s ease",
        cursor: "pointer",
        height: expanded ? "180px" : "60px", // adjust heights as needed
        overflow: "hidden",
      }}
      onClick={() => setExpanded(!expanded)}
    >
      <div style={{ display: "flex", flexDirection: "row", height: "55px" }}>
        <div
          style={{
            backgroundColor,
            padding: "15px",
            width: "170px",
            borderRadius: "10px",
            textAlign: "center",
          }}
          id="Title"
        >
          <strong>{alert.title}</strong>
        </div>
        <div style={{ marginLeft: "10px", padding: "6px" }}>
          {alert.timestamp.slice(0, -2)}
          <br />
          <p style={{padding: "0px"}}id="content">Satellite 1 at risk</p>
          
        </div>
      </div>
      {expanded && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "15px",
            gap: "10px",
            textAlign: "center",
          }}
        >
          {/* Extra info when expanded */}
          <strong style={{ margin: "10px" }}>
            Recommended Course of Action:
          </strong>
          <button
            style={{
              width: "100%",
              boxSizing:"border-box" /* includes padding and border in width */,
              height: "45px",
              fontSize: "16px",
              borderRadius: "15px",
              border: "0px solid #16161fff",
              backgroundColor: "#FFCC33",
              color: "white",
            }}
            onClick={() => {
                const el = document.getElementById("Title");
                 if (el) el.style.backgroundColor = "#44cc44"; // or any color}
                const c = document.getElementById("content")
                if (c) c.innerHTML = "";
                if (onClick) onClick();
            }}>
            {alert.action}
          </button>
        </div>
      )}
    </div>
  );
};

export default AlertCard;
