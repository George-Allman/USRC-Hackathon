import * as THREE from "three";

/**
 * Generate a 3D orbit line around the Earth using orbital parameters.
 * All distances are in meters.
 * 
 * @param semiMajorAxis Semi-major axis in meters (distance from Earth's center)
 * @param eccentricity Eccentricity (0 = circular)
 * @param inclination Inclination in degrees (0 = equatorial)
 * @param ascendingNode Longitude of ascending node in degrees
 * @param argumentOfPeriapsis Argument of periapsis in degrees
 * @param segments Number of points along the orbit (default 256)
 */
export function createOrbitLine(
  semiMajorAxis: number,   // in meters
  eccentricity: number,
  inclination: number,
  ascendingNode: number,
  argumentOfPeriapsis: number,
  segments: number = 256,
): THREE.LineLoop {
    semiMajorAxis = semiMajorAxis/6371000
  const points: THREE.Vector3[] = [];
  const color = new THREE.Color(0xa7a7a7);

  const inc = THREE.MathUtils.degToRad(inclination);
  const raan = THREE.MathUtils.degToRad(ascendingNode);
  const argPeri = THREE.MathUtils.degToRad(argumentOfPeriapsis);

  for (let j = 0; j <= segments; j++) {
    const trueAnomaly = (j / segments) * 2 * Math.PI; // angle along the orbit

    // Orbital radius in meters
    const r = (semiMajorAxis * (1 - eccentricity ** 2)) / (1 + eccentricity * Math.cos(trueAnomaly));

    // Position in orbital plane
    let x = r * Math.cos(trueAnomaly);
    let y = r * Math.sin(trueAnomaly);
    let z = 0;

    const pos = new THREE.Vector3(x, y, z);

    // Rotate by argument of periapsis around z
    pos.applyAxisAngle(new THREE.Vector3(0, 0, 1), argPeri);

    // Rotate by inclination around x
    pos.applyAxisAngle(new THREE.Vector3(1, 0, 0), inc);

    // Rotate by RAAN around z
    pos.applyAxisAngle(new THREE.Vector3(0, 0, 1), raan);

    points.push(pos);
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color });

  return new THREE.LineLoop(geometry, material);
}
