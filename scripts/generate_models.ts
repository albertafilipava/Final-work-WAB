import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Polyfill FileReader for GLTFExporter in Node.js
class NodeFileReader {
  onload: any = null;
  onloadend: any = null;
  onerror: any = null;
  result: any = null;

  async readAsArrayBuffer(blob: Blob) {
    try {
      this.result = await blob.arrayBuffer();
      if (this.onloadend) {
        this.onloadend({ target: this });
      }
      if (this.onload) {
        this.onload({ target: this });
      }
    } catch (err) {
      if (this.onerror) {
        this.onerror(err);
      }
    }
  }
}
(globalThis as any).FileReader = NodeFileReader;

const modelsDir = path.resolve(process.cwd(), 'public/models');
fs.mkdirSync(modelsDir, { recursive: true });

function exportGLB(scene: THREE.Object3D, filename: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      scene,
      (gltf) => {
        const buffer = Buffer.from(gltf as ArrayBuffer);
        fs.writeFileSync(path.join(modelsDir, filename), buffer);
        console.log(`Saved: ${filename} (${buffer.byteLength} bytes)`);
        resolve();
      },
      (error) => {
        console.error(`Error exporting ${filename}:`, error);
        reject(error);
      },
      { binary: true }
    );
  });
}

// 1. Krzesło Scandic
function createChair(): THREE.Group {
  const group = new THREE.Group();
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.35, metalness: 0.1 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7, metalness: 0.05 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2, metalness: 0.8 });

  // Seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.85), seatMat);
  seat.position.y = 0.52;
  group.add(seat);

  // Backrest
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.65, 0.08), seatMat);
  back.position.set(0, 0.9, -0.38);
  back.rotation.x = -0.08;
  group.add(back);

  // Cushion top
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.05, 0.78), seatMat);
  cushion.position.y = 0.58;
  group.add(cushion);

  // Frame connector
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.04, 0.7), metalMat);
  frame.position.y = 0.47;
  group.add(frame);

  // Legs with splay
  const legGeo = new THREE.CylinderGeometry(0.02, 0.035, 0.5, 16);
  const angles = [
    [-0.32, 0.25, -0.32, 0.1, -0.1],
    [0.32, 0.25, -0.32, 0.1, 0.1],
    [-0.32, 0.25, 0.32, -0.1, -0.1],
    [0.32, 0.25, 0.32, -0.1, 0.1],
  ];
  angles.forEach(([x, y, z, rx, rz]) => {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(x, y, z);
    leg.rotation.x = rx;
    leg.rotation.z = rz;
    group.add(leg);
  });

  return group;
}

// 2. Lampa biurkowa Arc
function createLamp(): THREE.Group {
  const group = new THREE.Group();
  const lampMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.25, metalness: 0.7 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.9 });
  const lightMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.1, emissive: 0xfef08a, emissiveIntensity: 0.8 });

  // Heavy circular base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.05, 32), lampMat);
  base.position.y = 0.025;
  group.add(base);

  // Lower Stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.8, 20), brassMat);
  stem.position.set(0, 0.42, 0);
  group.add(stem);

  // Joint
  const joint = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 20), brassMat);
  joint.position.set(0, 0.82, 0);
  group.add(joint);

  // Curved upper arm
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 20), brassMat);
  arm.position.set(0.18, 0.96, 0);
  arm.rotation.z = -Math.PI / 4;
  group.add(arm);

  // Head joint
  const headJoint = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), brassMat);
  headJoint.position.set(0.36, 1.14, 0);
  group.add(headJoint);

  // Conical shade
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.3, 32, 1, true), lampMat);
  shade.position.set(0.48, 1.05, 0);
  shade.rotation.z = Math.PI / 3;
  group.add(shade);

  // Bulb
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), lightMat);
  bulb.position.set(0.44, 1.07, 0);
  group.add(bulb);

  return group;
}

// 3. Mechanizm przekładni
function createGears(): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2, metalness: 0.85 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.8 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.6 });

  // Base stand
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.7), frameMat);
  base.position.y = 0.05;
  group.add(base);

  // Upright pillars
  const pillar1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.7, 0.12), frameMat);
  pillar1.position.set(-0.4, 0.4, 0);
  group.add(pillar1);

  const pillar2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.7, 0.12), frameMat);
  pillar2.position.set(0.4, 0.4, 0);
  group.add(pillar2);

  // Big gear (left)
  const bigGear = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 28), brassMat);
  bigGear.rotation.x = Math.PI / 2;
  bigGear.position.set(-0.35, 0.45, 0);
  group.add(bigGear);

  // Center hub big gear
  const hub1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 24), steelMat);
  hub1.rotation.x = Math.PI / 2;
  hub1.position.set(-0.35, 0.45, 0);
  group.add(hub1);

  // Small gear (right)
  const smallGear = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 18), steelMat);
  smallGear.rotation.x = Math.PI / 2;
  smallGear.position.set(0.35, 0.45, 0);
  group.add(smallGear);

  // Center hub small gear
  const hub2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 24), brassMat);
  hub2.rotation.x = Math.PI / 2;
  hub2.position.set(0.35, 0.45, 0);
  group.add(hub2);

  return group;
}

// 4. Pawilon architektoniczny
function createPavilion(): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85, metalness: 0.05 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6, metalness: 0.1 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.3, metalness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.65 });

  // Floating plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 1.8), stoneMat);
  plinth.position.y = 0.06;
  group.add(plinth);

  // Steps
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.4), stoneMat);
  step.position.set(0, 0.03, 1.0);
  group.add(step);

  // Timber decking
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.03, 1.6), darkWoodMat);
  deck.position.y = 0.13;
  group.add(deck);

  // 4 slender columns
  const colCoords = [
    [-0.68, 0.6, -0.68],
    [0.68, 0.6, -0.68],
    [-0.68, 0.6, 0.68],
    [0.68, 0.6, 0.68],
  ];
  const colGeo = new THREE.BoxGeometry(0.06, 0.94, 0.06);
  colCoords.forEach(([x, y, z]) => {
    const col = new THREE.Mesh(colGeo, steelMat);
    col.position.set(x, y, z);
    group.add(col);
  });

  // Cantilevered thin roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 2.0), steelMat);
  roof.position.y = 1.1;
  group.add(roof);

  // Feature glass enclosure
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.03), glassMat);
  glass.position.set(0, 0.58, -0.4);
  group.add(glass);

  return group;
}

// 5. Słuchawki bezprzewodowe
function createHeadphones(): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.4 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.8, metalness: 0.05 });
  const aluminumMat = new THREE.MeshStandardMaterial({ color: 0xa1a1aa, roughness: 0.2, metalness: 0.9 });

  // Arch headband
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.028, 16, 48, Math.PI), aluminumMat);
  band.position.set(0, 0.52, 0);
  group.add(band);

  // Cushion under headband
  const bandCushion = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 16, 36, Math.PI * 0.7), leatherMat);
  bandCushion.position.set(0, 0.53, 0);
  bandCushion.rotation.z = Math.PI * 0.15;
  group.add(bandCushion);

  // Left Cup & Pad
  const cupGeo = new THREE.CylinderGeometry(0.18, 0.17, 0.07, 32);
  const padGeo = new THREE.TorusGeometry(0.16, 0.045, 16, 32);

  const leftCup = new THREE.Mesh(cupGeo, bodyMat);
  leftCup.rotation.z = Math.PI / 2;
  leftCup.position.set(-0.48, 0.48, 0);
  group.add(leftCup);

  const leftPad = new THREE.Mesh(padGeo, leatherMat);
  leftPad.rotation.y = Math.PI / 2;
  leftPad.position.set(-0.43, 0.48, 0);
  group.add(leftPad);

  // Right Cup & Pad
  const rightCup = new THREE.Mesh(cupGeo, bodyMat);
  rightCup.rotation.z = Math.PI / 2;
  rightCup.position.set(0.48, 0.48, 0);
  group.add(rightCup);

  const rightPad = new THREE.Mesh(padGeo, leatherMat);
  rightPad.rotation.y = Math.PI / 2;
  rightPad.position.set(0.43, 0.48, 0);
  group.add(rightPad);

  return group;
}

// 6. Wazon geometryczny
function createVase(): THREE.Group {
  const group = new THREE.Group();
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.25, metalness: 0.15 });
  const goldRimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.15, metalness: 0.9 });

  // Faceted vase lower body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.4, 0.9, 8), ceramicMat);
  body.position.y = 0.45;
  group.add(body);

  // Waist ring
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.35, 8), ceramicMat);
  waist.position.y = 1.05;
  group.add(waist);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.25, 8), ceramicMat);
  neck.position.y = 1.3;
  group.add(neck);

  // Gold rim ring
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 12, 24), goldRimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.42;
  group.add(rim);

  return group;
}

async function run() {
  console.log('Generating GLBs...');
  await exportGLB(createChair(), 'chair.glb');
  await exportGLB(createLamp(), 'lamp.glb');
  await exportGLB(createGears(), 'gears.glb');
  await exportGLB(createPavilion(), 'pavilion.glb');
  await exportGLB(createHeadphones(), 'headphones.glb');
  await exportGLB(createVase(), 'vase.glb');
  console.log('All 6 sample models generated successfully!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
