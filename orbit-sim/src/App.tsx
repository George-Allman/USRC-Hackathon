import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import earthTextureFile from "/textures/earth.jpg";
import SideBar from "./SideBar";
import { createOrbitLine } from "./orbitUtils";
import { Satellite } from "./Satellite";
import logo from "./assets/logo.png";
import AlertCard from "./Alert";
import type { Alert } from "./Alert";
import { useState } from "react";
import { log } from "three/tsl";

if (Notification.permission === "default") {
  Notification.requestPermission();
}

function sendNotification(body: string) {
  if (Notification.permission === "granted") {
    const notif = new Notification("Orbit Guard, Moderate Alert", {
      body,
    });

    notif.onclick = () => {
      window.focus();
    };
  }
}

let satellitesDict: { [key: string]: Satellite } = {}; 
let i = 0;

function createSatelliteMesh(colorp: number) {
  const geometry = new THREE.SphereGeometry(0.03, 16, 16);
  const material = new THREE.MeshBasicMaterial({ color: colorp});
  const mesh = new THREE.Mesh(geometry, material);

  return mesh;
}

function createLabel(name: string) {
  const canvas = document.createElement("canvas");
  const size = 400;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.font = "48px Arial";
  ctx.textAlign = "center";
  ctx.fillText(name, size / 2, size / 2);

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.5, 0.5, 0.5); // adjust size
  return sprite;
}

// Preset orbit line (around the equator)
function createPresetOrbitLine(
  radius: number = 1.5,
  color: number = 0xff0000,
  segments: number = 256
) {
  const points: THREE.Vector3[] = [];
  for (let j = 0; j <= segments; j++) {
    const theta = (j / segments) * 2 * Math.PI;
    points.push(
      new THREE.Vector3(radius * Math.cos(theta), 0, radius * Math.sin(theta))
    );
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color });
  return new THREE.LineLoop(geometry, material);
}

const App: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  let scene = new THREE.Scene();
  let orbitLinesDict: { [key: string]: THREE.LineLoop } = {};
  let labelsDict: { [key: string]: THREE.Sprite } = {};
  let meshesDict: { [key: string]: THREE.Mesh } = {};

  const [alerts, setAlerts] = useState<Alert[]>([]);

  function changeOrbit(satelliteName: string) {
        console.log(satellitesDict)
    console.log("Help")
      if (!satellitesDict[satelliteName]) {
    console.warn(`${satelliteName} does not exist`);
    console.log(satellitesDict)
    return;
  }

    scene.remove(orbitLinesDict[satelliteName]);
    scene.remove(labelsDict[satelliteName]);
    scene.remove(meshesDict[satelliteName]);
    satellitesDict[satelliteName].changeSemiMajorAxis();
    orbitLinesDict[satelliteName] =
      satellitesDict[satelliteName].createOrbitLine();
    labelsDict[satelliteName] = createLabel(satelliteName);
    meshesDict[satelliteName] = createSatelliteMesh(0xff4444);
    const initialPos = satellitesDict[satelliteName].getPositionAt(new Date());
    meshesDict[satelliteName].position.copy(initialPos);
    labelsDict[satelliteName].position
      .copy(initialPos)
      .add(new THREE.Vector3(0, 0.1, 0));
    scene.add(orbitLinesDict[satelliteName]);
    scene.add(meshesDict[satelliteName]);
    scene.add(labelsDict[satelliteName]);
  }

  function showDebris() {
    const par = {
      date: `26/10/2025`,
      time: `10:38`,
    };

    const pos = satellitesDict["Satellite 1"].getPositionAt(new  Date(2025, 9, 26, 10, 30, 0));
    console.log(satellitesDict)
    const debris = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 128, 128),
      new THREE.MeshPhongMaterial({
        color: 0xff0000,
        shininess: 5,
        transparent: true,
        opacity: 0.4,
      })
    );
    debris.position.copy(pos);
    scene.add(debris);
    const severity = "High";
    let timestamp = new Date().toLocaleString();
    const label = createLabel("Debris Field");
    label.position.copy(pos).add(new THREE.Vector3(0, 0.1, 0));
    scene.add(label);
    const newAlerts: Alert[] = [
      {
        id: Date.now() + Math.random(),
        severity,
        timestamp,
        title: "Debris",
        action: "Increase Altitude by 10km"
      },
    ];
    setAlerts(newAlerts);
  }

  const fetchCMEAlerts = () => {
    const API_KEY = "boucLxBFb4JIzsZGBDCcfbZwNgNcnpFcyyTURkJN";

    const today = new Date();
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    const formatDate = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}`;

    const startDate = "26-10-2025";
    const endDate = "27-10-2025";

    fetch(
      `https://api.nasa.gov/DONKI/CME?startDate=${startDate}&endDate=${endDate}&api_key=${API_KEY}`
    )
      .then((res) => res.json())
      .then((data) => {
        const seenTimestamps = new Set<string>();
        const newAlerts: Alert[] = [];
        let timestamp = "";

        for (const cme of data) {
          const analysis = cme.cmeAnalyses?.[0];
          const speed = analysis?.speed || 0;

          let severity: Alert["severity"] = "Low";
          if (speed > 1000) severity = "High";
          else if (speed > 500) severity = "Moderate";

          // Use CME startTime or analysis time for timestamp
          timestamp = new Date().toLocaleString(); // or cme.startTime

          // Only add the first CME per unique timestamp
          if (!seenTimestamps.has(timestamp)) {
            newAlerts.push({
              id: Date.now() + Math.random(),
              severity,
              timestamp,
              title: "Coronal Mass Ejection",
              action: "Power down electronics"
            });
            seenTimestamps.add(timestamp);
          }
        }

        console.log(newAlerts);
        sendNotification(
          `Coronal Mass ejection at ${timestamp} \nSatellite 1 at Risk \nRecommended Course of action\nPower down electronics`
        );
        const alert = document.getElementById("Alert")
        if(alert) alert.style.backgroundColor = "#ff4444"
        setAlerts(newAlerts);
      })
      .catch((err) => console.error("Error fetching CME data:", err));
  };

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene, camera, renderer

    const camera = new THREE.PerspectiveCamera(
      60,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 3);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(
      mountRef.current.clientWidth,
      mountRef.current.clientHeight
    );
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;

    // Lighting
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 3, 5);
    scene.add(directionalLight);
    scene.add(new THREE.AmbientLight(0x333333));

    // Earth
    const loader = new THREE.TextureLoader();
    const globeTexture = loader.load(earthTextureFile);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(1, 128, 128),
      new THREE.MeshPhongMaterial({ map: globeTexture, shininess: 5 })
    );
    scene.add(globe);

    // Atmosphere
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.02, 128, 128),
      new THREE.MeshBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.1,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(atmosphere);

    const orbitLine = createOrbitLine(1.5, 0, 0, 0, 0);
    orbitLine.frustumCulled = false;
    sceneRef.current?.add(orbitLine);

    // Render loop
    const animate = () => {
      requestAnimationFrame(animate);

      controls.update();

      renderer.render(scene, camera);
    };
    animate();

    // Resize
    const handleResize = () => {
      if (!mountRef.current || !cameraRef.current || !rendererRef.current)
        return;
      const width = mountRef.current.clientWidth;
      const height = mountRef.current.clientHeight;
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };
    window.addEventListener("resize", handleResize);
    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleSimulate = (params: any) => {
    const [day, month, year] = params.date.split("/").map(Number);
    const [hours, minutes] = params.time.split(":").map(Number);
    const dat = document.getElementById("date")
    const tim = document.getElementById("tim")
    if(dat)dat.innerHTML = params.date
    if(tim)tim.innerHTML = params.time

    // Note: months are 0-indexed in JS Date (0 = Jan, 11 = Dec)
    const date = new Date(year, month - 1, day, hours, minutes, 0, 0);

    for (const key in satellitesDict) {
      scene.remove(meshesDict[key]);
      scene.remove(labelsDict[key]);
      console.log(satellitesDict)

      const position = satellitesDict[key].getPositionAt(date);
      console.log(satellitesDict)

      meshesDict[key].position.copy(position);
      labelsDict[key].position.copy(position).add(new THREE.Vector3(0, 0.1, 0));

      scene.add(meshesDict[key]);
      scene.add(labelsDict[key]);

      showDebris();
    }
  };

  const [visible, setVisible] = useState(true);

  // Callback for sidebar
  const handleAddSatellite = (params: any) => {
    const satellite = new Satellite(
      params.name,
      parseFloat(params.semiMajor),
      parseFloat(params.eccentricity),
      parseFloat(params.inclination),
      parseFloat(params.longitude),
      parseFloat(params.argument),
      parseFloat(params.trueAnomaly),
      new Date()
    );

    satellitesDict[satellite.name] = satellite;
    console.log(satellitesDict)
    console.log(satellite.name)
    orbitLinesDict[satellite.name] = satellite.createOrbitLine();
    labelsDict[satellite.name] = createLabel(satellite.name);
    if(i == 0){
      meshesDict[satellite.name] = createSatelliteMesh(0xa7a7a7);
    }
    else if(i == 1){
      meshesDict[satellite.name] = createSatelliteMesh(0xffaa33);
    }
    else{
      meshesDict[satellite.name] = createSatelliteMesh(0x44cc44);
    }
    i+=1;
    const initialPos = satellite.getPositionAt(new Date());
    meshesDict[satellite.name].position.copy(initialPos);
    labelsDict[satellite.name].position
      .copy(initialPos)
      .add(new THREE.Vector3(0, 0.1, 0));
    scene.add(orbitLinesDict[satellite.name]);
    scene.add(meshesDict[satellite.name]);
    scene.add(labelsDict[satellite.name]);
    fetchCMEAlerts();
  };
  return (
    <div style={{ display: "flex", width: "100vw", height: "100vh" }}>
      <div style={{ width: "500px" }}>
        <SideBar
          onAddSatellite={handleAddSatellite}
          onSimulate={handleSimulate}
          alerts={alerts} // <- your state array of type Alert[]
          onChangeOrbit={changeOrbit} // <-- pass the function
          satellitesDict={satellitesDict}
        />
      </div>
      <div ref={mountRef} style={{ flex: 1, position: "relative" }} />
      <img
        src={logo}
        style={{
          position: "absolute",
          top: "5px",
          right: "5px",
          zIndex: "9999",
          width: "300px",
        }}
      ></img>
      <p
        style={{
          position: "absolute",
          bottom: "35px",
          right: "25px",
          zIndex: "9999",
          color: "white",
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
          fontSize: "25px",
        }}
        id="tim"
      >
        22:38
      </p>
      <p
        style={{
          position: "absolute",
          bottom: "0px",
          right: "25px",
          zIndex: "9999",
          color: "white",
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
          fontSize: "25px",
        }}
        id="dat"
      >
        25/10/2025
      </p>
    </div>
  );
};

export default App;
