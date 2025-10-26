// Simulation.ts
import * as THREE from "three";
import { createOrbitLine } from "./orbitUtils";

/**
 * Satellite object representing a satellite in orbit
 */
export interface Satellite {
  name: string; // Satellite identifier
  semiMajorAxis: number; // km
  eccentricity: number; // 0 = circular
  inclination: number; // degrees
  longitudeOfAscendingNode: number; // RAAN in degrees
  argumentOfPeriapsis: number; // degrees
  trueAnomalyAtEpoch: number; // degrees
  launchEpoch: Date; // Reference launch date/time
  type?: string; // Optional satellite type
}

/**
 * Collision event placeholder
 */
export interface CollisionEvent {
  satA: Satellite;
  satB: Satellite;
  distanceKm: number;
  time: Date;
}

/**
 * Solar event placeholder
 */
export interface SolarEvent {
  sat: Satellite;
  eventDescription: string;
  time: Date;
}

export class Simulation {
  satellites: Satellite[] = [];

  constructor() {}

  /**
   * Add a satellite to the simulation
   */
  addSatellite(sat: Satellite) {
    this.satellites.push(sat);
  }

    getOrbitMeshes(): THREE.LineLoop[] {
    return this.satellites.map(sat =>
      createOrbitLine(
        sat.semiMajorAxis,
        sat.eccentricity,
        sat.inclination,
        sat.longitudeOfAscendingNode,
        sat.argumentOfPeriapsis
      )
    );
  }

  /**
   * Compute satellite 3D position at a given timestamp
   * Placeholder: returns a Vector3 along x-axis for now
   */
  getPositionAt(sat: Satellite, time: Date): THREE.Vector3 {
    const mu = 398600; // km^3 / s^2, Earth's gravitational parameter

    // 1. Elapsed time in seconds since launchEpoch
    const dt = (time.getTime() - sat.launchEpoch.getTime()) / 1000;

    // 2. Convert angles to radians
    const a = sat.semiMajorAxis;
    const e = sat.eccentricity;
    const i = THREE.MathUtils.degToRad(sat.inclination);
    const RAAN = THREE.MathUtils.degToRad(sat.longitudeOfAscendingNode);
    const argPeriapsis = THREE.MathUtils.degToRad(sat.argumentOfPeriapsis);
    const trueAnomaly0 = THREE.MathUtils.degToRad(sat.trueAnomalyAtEpoch);

    // 3. Mean motion
    const n = Math.sqrt(mu / a ** 3); // rad/s

    // 4. Eccentric anomaly at epoch
    const E0 =
      2 * Math.atan(Math.sqrt((1 - e) / (1 + e)) * Math.tan(trueAnomaly0 / 2));

    // 5. Mean anomaly at epoch
    const M0 = E0 - e * Math.sin(E0);

    // 6. Mean anomaly at current time
    const M = M0 + n * dt;

    // 7. Solve Kepler's equation for current eccentric anomaly E
    let E = M; // initial guess
    for (let j = 0; j < 10; j++) {
      // iterate Newton-Raphson
      E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    }

    // 8. True anomaly
    const nu = 2 * Math.atan(Math.sqrt((1 + e) / (1 - e)) * Math.tan(E / 2));

    // 9. Radius
    const r = a * (1 - e * Math.cos(E));

    // 10. Position in orbital plane
    let xOrb = r * Math.cos(nu);
    let yOrb = r * Math.sin(nu);
    let zOrb = 0;

    const pos = new THREE.Vector3(xOrb, yOrb, zOrb);

    // 11. Rotate by argument of periapsis (around z)
    pos.applyAxisAngle(new THREE.Vector3(0, 0, 1), argPeriapsis);

    // 12. Rotate by inclination (around x)
    pos.applyAxisAngle(new THREE.Vector3(1, 0, 0), i);

    // 13. Rotate by RAAN (around z)
    pos.applyAxisAngle(new THREE.Vector3(0, 0, 1), RAAN);

    return pos;
  }

  /**
   * Detect collisions (placeholder)
   */
  checkCollisions(): CollisionEvent[] {
    // TODO: implement collision detection
    return [];
  }

  /**
   * Check for solar events (placeholder)
   */
  checkSolarWeather(time: Date): SolarEvent[] {
    // TODO: implement solar weather analysis
    return [];
  }
}
