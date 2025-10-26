import * as THREE from "three";
import { createOrbitLine } from "./orbitUtils";

export class Satellite {
  name: string;
  semiMajorAxis: number;
  eccentricity: number;
  inclination: number;
  longitudeOfAscendingNode: number;
  argumentOfPeriapsis: number;
  trueAnomalyAtEpoch: number;
  launchEpoch: Date;

  constructor(
    name: string,
    semiMajorAxis: number,
    eccentricity: number,
    inclination: number,
    longitudeOfAscendingNode: number,
    argumentOfPeriapsis: number,
    trueAnomalyAtEpoch: number,
    launchEpoch: Date
  ) {
    this.name = name;
    this.semiMajorAxis = semiMajorAxis;
    this.eccentricity = eccentricity;
    this.inclination = inclination;
    this.longitudeOfAscendingNode = longitudeOfAscendingNode;
    this.argumentOfPeriapsis = argumentOfPeriapsis;
    this.trueAnomalyAtEpoch = trueAnomalyAtEpoch;
    this.launchEpoch = launchEpoch;
  }

  changeSemiMajorAxis(){
    this.semiMajorAxis += 500000.0;
  }

 getPositionAt(time: Date): THREE.Vector3 {
    const referenceEpoch = new Date(2000, 0, 1, 12, 0, 0)
  const mu = 3.986004418e14; // Earth's gravitational parameter in m^3/s^2
  const dt = (time.getTime() - referenceEpoch.getTime()) / 1000; // elapsed seconds

  // Orbital elements in radians where needed
  const a = this.semiMajorAxis;   // in meters
  const e = this.eccentricity;
  const i = THREE.MathUtils.degToRad(this.inclination);
  const RAAN = THREE.MathUtils.degToRad(this.longitudeOfAscendingNode);
  const argPeriapsis = THREE.MathUtils.degToRad(this.argumentOfPeriapsis);
  const trueAnomaly0 = THREE.MathUtils.degToRad(this.trueAnomalyAtEpoch);

  // Mean motion (rad/s)
  const n = Math.sqrt(mu / a ** 3);

  // Eccentric anomaly at epoch
  const E0 = 2 * Math.atan(Math.sqrt((1 - e) / (1 + e)) * Math.tan(trueAnomaly0 / 2));

  // Mean anomaly at epoch
  const M0 = E0 - e * Math.sin(E0);

  // Mean anomaly at current time
  const M = M0 + n * dt;

  // Solve Kepler's equation using Newton-Raphson
  let E = M;
  for (let j = 0; j < 10; j++) {
    E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }

  // True anomaly
  const nu = 2 * Math.atan(Math.sqrt((1 + e) / (1 - e)) * Math.tan(E / 2));

  // Radius (meters)
  const r = a * (1 - e * Math.cos(E));

  // Position in orbital plane
  let xOrb = r * Math.cos(nu);
  let yOrb = r * Math.sin(nu);
  let zOrb = 0;

  const pos = new THREE.Vector3(xOrb, yOrb, zOrb);

  // Rotate by argument of periapsis, inclination, RAAN
  pos.applyAxisAngle(new THREE.Vector3(0, 0, 1), argPeriapsis); // ω
  pos.applyAxisAngle(new THREE.Vector3(1, 0, 0), i);            // i
  pos.applyAxisAngle(new THREE.Vector3(0, 0, 1), RAAN);         // Ω

  return pos.divideScalar(6371000);; // position in meters
}
  createOrbitLine(){
    return createOrbitLine(this.semiMajorAxis,
        this.eccentricity,
        this.inclination,
        this.longitudeOfAscendingNode,
        this.argumentOfPeriapsis
    )
  }
}
