// src/Sidebar.tsx
import React, { useState } from "react";
import "./SideBar.css";
import { time } from "three/tsl";
import AlertCard from "./Alert";
import type { Alert } from "./Alert";
import { Satellite } from "./Satellite";

interface SidebarProps {
  onAddSatellite?: (params: {
    name: string;
    semiMajor: string;
    eccentricity: string;
    inclination: string;
    longitude: string;
    argument: string;
    trueAnomaly: string;
  }) => void;
  onSimulate?: (params: { date: string; time: string }) => void;
alerts: Alert[];
  onChangeOrbit?: (satelliteName: string) => void; // <- add this
  satellitesDict:  { [key: string]: Satellite }
}

const SideBar: React.FC<SidebarProps> = ({ onAddSatellite, onSimulate, alerts, onChangeOrbit, satellitesDict}) => {
  const [activeTab, setActiveTab] = useState("tab1");

  const [params, setParams] = useState({
    name: "",
    semiMajor: "1.5",
    eccentricity: "",
    inclination: "",
    longitude: "",
    argument: "",
    trueAnomaly: "",
  });

  const [simParams, setSimParams] = useState({
    date: "",
    time: "",
  });

  const allFieldsFilled = Object.values(params).every(
    (val) => val.trim() !== ""
  );
  const allSimFieldsFilled = Object.values(simParams).every(
    (val) => val.trim() !== ""
  );

  const buttonStyle: React.CSSProperties = {
    flex: 1,
    padding: "12px 0",
    background: "none",
    border: "none",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    fontSize: "20px",
    cursor: "pointer",
    position: "relative",
    color: "#fff",
    outline: "none",
  };

  const underlineStyle: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "3px",
    background: "#FFCC33",
    borderRadius: "2px",
    transition: "transform 0.3s ease",
  };

  const contentStyle: React.CSSProperties = {
    textAlign: "center",
    marginTop: "40px",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  };

  const paramInput: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box" /* includes padding and border in width */,
    padding: "10px 20px",
    marginBottom: "15px",
    height: "45px",
    fontSize: "16px",
    borderRadius: "15px",
    border: "0px solid #16161fff",
    backgroundColor: "#272836ff",
    color: "#ffffffff",
  };

  const addButton: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box" /* includes padding and border in width */,
    padding: "10px 20px",
    marginBottom: "15px",
    height: "45px",
    fontSize: "16px",
    borderRadius: "15px",
    border: "0px solid #16161fff",
    backgroundColor: allFieldsFilled ? "#FFCC33" : "grey",
    color: allFieldsFilled ? "#ffffffff" : "#535353ff",
    cursor: allFieldsFilled ? "pointer" : "not-allowed",
    transition: "background-color 0.3s ease",
  };

  const simulateButton: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box" /* includes padding and border in width */,
    padding: "10px 20px",
    marginBottom: "15px",
    height: "45px",
    fontSize: "16px",
    borderRadius: "15px",
    border: "0px solid #16161fff",
    backgroundColor: allSimFieldsFilled ? "#FFCC33" : "grey",
    color: allSimFieldsFilled ? "#ffffffff" : "#535353ff",
    cursor: allSimFieldsFilled ? "pointer" : "not-allowed",
    transition: "background-color 0.3s ease",
  };

  const simulateNowButton: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box" /* includes padding and border in width */,
    padding: "10px 20px",
    marginBottom: "15px",
    height: "45px",
    fontSize: "16px",
    borderRadius: "15px",
    border: "0px solid #16161fff",
    backgroundColor: "#FFCC33",
    color: "#ffffffff",
    cursor: "pointer",
    transition: "background-color 0.3s ease",
  };

  return (
    <div
      style={{
        width: "400px",
        padding: "50px",
        paddingTop: "30px",
        height: "100vh",
        backgroundColor: "#2E2F41",
        color: "white",
        backdropFilter: "blur(5px)",
        zIndex: 10,
      }}
    >
      <div
        style={{
          display: "flex",
          gap: "50px",
          marginBottom: "20px",
        }}
      >
        <button style={buttonStyle} onClick={() => setActiveTab("tab1")}>
          Add
          {activeTab === "tab1" && <span style={underlineStyle} />}
        </button>

        <button style={buttonStyle} onClick={() => setActiveTab("tab2")}>
          Simulate
          {activeTab === "tab2" && <span style={underlineStyle} />}
        </button>

        <button style={buttonStyle} onClick={() => setActiveTab("tab3")} id="Alert">
          Alerts
          {activeTab === "tab3" && <span style={underlineStyle} />}
        </button>
      </div>
      <div className="tab-content" style={{ marginTop: "20px" }}>
        {activeTab === "tab1" && (
          <div style={contentStyle}>
            <h2>Satellite Details:</h2>
            <input
              style={paramInput}
              placeholder="Satellite ID/Name"
              id="Satellite-ID"
              onChange={(e) => {
                setParams({ ...params, name: e.target.value });
              }}
            ></input>
            <h2>Orbital Parameters:</h2>
            <input
              style={paramInput}
              placeholder="Semi Major Axis"
              id="Semi-Major-Axis"
              onChange={(e) =>
                setParams({ ...params, semiMajor: e.target.value })
              }
            ></input>
            <input
              style={paramInput}
              placeholder="Eccentricity"
              id="Eccentricity"
              onChange={(e) =>
                setParams({ ...params, eccentricity: e.target.value })
              }
            ></input>
            <input
              style={paramInput}
              placeholder="Inclination"
              id="Inclination"
              onChange={(e) =>
                setParams({ ...params, inclination: e.target.value })
              }
            ></input>
            <input
              style={paramInput}
              placeholder="Longitude Of Ascending Node"
              id="Longitude-Of-Ascending-Node"
              onChange={(e) =>
                setParams({ ...params, longitude: e.target.value })
              }
            ></input>
            <input
              style={paramInput}
              placeholder="Argument Of Periapsis"
              id="Argument-Of-Periapsis"
              onChange={(e) =>
                setParams({ ...params, argument: e.target.value })
              }
            ></input>
            <input
              style={paramInput}
              placeholder="True Anomaly"
              id="True-Anomaly"
              onChange={(e) =>
                setParams({ ...params, trueAnomaly: e.target.value })
              }
            ></input>
            <button
              style={addButton}
              onClick={() => {
                if (onAddSatellite) onAddSatellite(params);
              }}
              disabled={!allFieldsFilled}
            >
              Add Satellite
            </button>
            {/* You can put more components, forms, lists, etc. here */}
          </div>
        )}

        {activeTab === "tab2" && (
          <div style={contentStyle}>
            <div style={contentStyle}>
              <h2>When Do You Want To Simulate</h2>
              <input
                style={paramInput}
                placeholder="Select Date (DD/MM/YYYY)"
                id="Date Selection"
                onChange={(e) =>
                  setSimParams({ ...simParams, date: e.target.value })
                }
              ></input>
              <input
                style={paramInput}
                placeholder="Select Time (24 Hour, HH:MM)"
                id="Time Selection"
                onChange={(e) =>
                  setSimParams({ ...simParams, time: e.target.value })
                }
              ></input>
              <button
                style={simulateButton}
                onClick={() => {
                  if (onSimulate) onSimulate(simParams);
                }}
                disabled={!allSimFieldsFilled}
              >
                Simulate
              </button>
              <button
                style={simulateNowButton}
                onClick={() => {
                  const now = new Date();

                  const day = String(now.getDate()).padStart(2, "0");
                  const month = String(now.getMonth() + 1).padStart(2, "0"); // months are 0-indexed
                  const year = now.getFullYear();

                  const hours = String(now.getHours()).padStart(2, "0");
                  const minutes = String(now.getMinutes()).padStart(2, "0");

                  const par = {
                    date: `${day}/${month}/${year}`,
                    time: `${hours}:${minutes}`,
                  };
                  if (onSimulate) onSimulate(par);
                }}
              >
                Simulate Present
              </button>
            </div>
          </div>
        )}

{activeTab === "tab3" && (
  <div style={contentStyle}>
    {alerts.map((alert) => (
        <AlertCard key={alert.id} alert={alert} onClick={() => onChangeOrbit?.("Satellite 1")}/>
    ))}
  </div>
)}
      </div>
    </div>
  );
};

export default SideBar;
