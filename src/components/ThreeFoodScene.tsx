import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { LightingMode, MenuItem, IngredientSpotlight } from '../types';

interface ThreeFoodSceneProps {
  menuItem: MenuItem;
  lightingMode: LightingMode;
  lightIntensity: number;
  showSteam: boolean;
  showHotspots: boolean;
  activeAddons: string[];
  portionScale: number;
  isARCameraActive: boolean;
  onSelectHotspot?: (ingredient: IngredientSpotlight) => void;
}

export const ThreeFoodScene: React.FC<ThreeFoodSceneProps> = ({
  menuItem,
  lightingMode,
  lightIntensity,
  showSteam,
  showHotspots,
  activeAddons,
  portionScale,
  isARCameraActive,
  onSelectHotspot
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const foodGroupRef = useRef<THREE.Group | null>(null);
  const steamParticlesRef = useRef<THREE.Points | null>(null);
  const lightsRef = useRef<{
    mainSpot: THREE.SpotLight;
    ambient: THREE.AmbientLight;
    fillPoint: THREE.PointLight;
    rimLight: THREE.DirectionalLight;
    candleFlicker?: THREE.PointLight;
  } | null>(null);

  // Interaction tracking (orbit & pan & zoom)
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const rotationRef = useRef({ x: 0.35, y: 0.6 });
  const zoomRef = useRef(3.8);
  const targetZoomRef = useRef(3.8);
  const targetRotationRef = useRef({ x: 0.35, y: 0.6 });
  const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null);

  // Procedural canvas textures
  const createProceduralTextures = useCallback(() => {
    // Grill marks / meat texture
    const meatCanvas = document.createElement('canvas');
    meatCanvas.width = 512;
    meatCanvas.height = 512;
    const mctx = meatCanvas.getContext('2d')!;
    mctx.fillStyle = '#4a1e17';
    mctx.fillRect(0, 0, 512, 512);
    // Add mottled marbling
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const radius = Math.random() * 3 + 1;
      mctx.fillStyle = Math.random() > 0.4 ? '#8a3424' : '#2b100b';
      mctx.beginPath();
      mctx.arc(x, y, radius, 0, Math.PI * 2);
      mctx.fill();
    }
    // Grill scorch lines
    mctx.strokeStyle = '#180806';
    mctx.lineWidth = 14;
    for (let i = -200; i < 700; i += 70) {
      mctx.beginPath();
      mctx.moveTo(i, 0);
      mctx.lineTo(i + 250, 512);
      mctx.stroke();
    }
    const meatTex = new THREE.CanvasTexture(meatCanvas);

    // Marble plate texture
    const marbleCanvas = document.createElement('canvas');
    marbleCanvas.width = 512;
    marbleCanvas.height = 512;
    const pctx = marbleCanvas.getContext('2d')!;
    pctx.fillStyle = '#1c1f24';
    pctx.fillRect(0, 0, 512, 512);
    pctx.strokeStyle = 'rgba(255,255,255,0.08)';
    pctx.lineWidth = 2;
    for (let i = 0; i < 15; i++) {
      pctx.beginPath();
      pctx.moveTo(Math.random() * 512, Math.random() * 512);
      pctx.bezierCurveTo(
        Math.random() * 512, Math.random() * 512,
        Math.random() * 512, Math.random() * 512,
        Math.random() * 512, Math.random() * 512
      );
      pctx.stroke();
    }
    const plateTex = new THREE.CanvasTexture(marbleCanvas);

    // Salmon texture
    const salmonCanvas = document.createElement('canvas');
    salmonCanvas.width = 256;
    salmonCanvas.height = 256;
    const sctx = salmonCanvas.getContext('2d')!;
    sctx.fillStyle = '#ff6d54';
    sctx.fillRect(0, 0, 256, 256);
    sctx.strokeStyle = 'rgba(255,240,230,0.45)';
    sctx.lineWidth = 3;
    for (let y = 0; y < 256; y += 24) {
      sctx.beginPath();
      sctx.moveTo(0, y);
      sctx.lineTo(256, y + 12);
      sctx.stroke();
    }
    const salmonTex = new THREE.CanvasTexture(salmonCanvas);

    return { meatTex, plateTex, salmonTex };
  }, []);

  // Build dish geometry
  const buildDishModel = useCallback((modelKey: string, foodGroup: THREE.Group) => {
    // Clear previous objects
    while (foodGroup.children.length > 0) {
      const obj = foodGroup.children[0];
      foodGroup.remove(obj);
    }

    const { meatTex, plateTex, salmonTex } = createProceduralTextures();

    // 1. Ceramic Plate / Slate Base
    const plateGeo = new THREE.CylinderGeometry(1.6, 1.45, 0.08, 48);
    const plateMat = new THREE.MeshStandardMaterial({
      map: plateTex,
      color: 0x1f232b,
      roughness: 0.35,
      metalness: 0.15,
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = -0.04;
    plate.receiveShadow = true;
    foodGroup.add(plate);

    // Plate rim accent
    const rimGeo = new THREE.TorusGeometry(1.58, 0.02, 16, 48);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37, // Gold rim accent
      metalness: 0.85,
      roughness: 0.25,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.01;
    foodGroup.add(rim);

    // 2. Specific Dish Builders
    switch (modelKey) {
      case 'wagyu-steak': {
        // Thick seared steak
        const steakShape = new THREE.Shape();
        steakShape.moveTo(-0.9, -0.4);
        steakShape.bezierCurveTo(-1.1, 0.2, -0.6, 0.8, 0.3, 0.7);
        steakShape.bezierCurveTo(0.9, 0.6, 1.0, -0.1, 0.6, -0.6);
        steakShape.bezierCurveTo(0.1, -0.8, -0.6, -0.7, -0.9, -0.4);

        const extrudeSettings = {
          steps: 2,
          depth: 0.38,
          bevelEnabled: true,
          bevelThickness: 0.06,
          bevelSize: 0.05,
          bevelSegments: 4,
        };

        const steakGeo = new THREE.ExtrudeGeometry(steakShape, extrudeSettings);
        steakGeo.center();
        const steakMat = new THREE.MeshStandardMaterial({
          map: meatTex,
          color: 0x5a2318,
          roughness: 0.45,
          metalness: 0.1,
          bumpScale: 0.08,
        });
        const steak = new THREE.Mesh(steakGeo, steakMat);
        steak.rotation.x = -Math.PI / 2;
        steak.position.set(-0.1, 0.22, 0.05);
        steak.castShadow = true;
        steak.receiveShadow = true;
        foodGroup.add(steak);

        // Melting Herb Butter slab
        const butterGeo = new THREE.BoxGeometry(0.35, 0.12, 0.28);
        const butterMat = new THREE.MeshStandardMaterial({
          color: 0xfdf390,
          roughness: 0.2,
          metalness: 0.05,
        });
        const butter = new THREE.Mesh(butterGeo, butterMat);
        butter.position.set(0.05, 0.44, 0.05);
        butter.rotation.y = 0.3;
        butter.castShadow = true;
        foodGroup.add(butter);

        // Rosemary Sprig
        const stemCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.5, 0.42, -0.3),
          new THREE.Vector3(-0.1, 0.45, -0.1),
          new THREE.Vector3(0.4, 0.48, 0.1),
        ]);
        const stemGeo = new THREE.TubeGeometry(stemCurve, 16, 0.02, 8, false);
        const herbMat = new THREE.MeshStandardMaterial({ color: 0x245426, roughness: 0.6 });
        const stem = new THREE.Mesh(stemGeo, herbMat);
        stem.castShadow = true;
        foodGroup.add(stem);

        // Rosemary needles
        for (let i = 0; i < 18; i++) {
          const t = i / 18;
          const pt = stemCurve.getPoint(t);
          const needleGeo = new THREE.ConeGeometry(0.015, 0.1, 4);
          const needle = new THREE.Mesh(needleGeo, herbMat);
          needle.position.copy(pt);
          needle.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 2);
          foodGroup.add(needle);
        }

        // Roasted Bone Marrow half-cylinder
        const marrowCylinderGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.65, 24, 1, false, 0, Math.PI);
        const boneMat = new THREE.MeshStandardMaterial({ color: 0xdec8ab, roughness: 0.7 });
        const bone = new THREE.Mesh(marrowCylinderGeo, boneMat);
        bone.rotation.z = Math.PI / 2;
        bone.position.set(0.7, 0.15, 0.5);
        bone.castShadow = true;
        foodGroup.add(bone);

        const marrowFillGeo = new THREE.BoxGeometry(0.6, 0.05, 0.42);
        const marrowFillMat = new THREE.MeshStandardMaterial({ color: 0xbf9b63, roughness: 0.3 });
        const marrowFill = new THREE.Mesh(marrowFillGeo, marrowFillMat);
        marrowFill.position.set(0.7, 0.14, 0.5);
        foodGroup.add(marrowFill);

        // Salt crystal flakes
        const saltMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.1,
          transmission: 0.8,
          thickness: 0.2,
        });
        for (let s = 0; s < 12; s++) {
          const saltGeo = new THREE.BoxGeometry(0.04, 0.02, 0.04);
          const salt = new THREE.Mesh(saltGeo, saltMat);
          salt.position.set(-0.4 + Math.random() * 0.8, 0.43, -0.2 + Math.random() * 0.5);
          salt.rotation.set(Math.random(), Math.random(), Math.random());
          foodGroup.add(salt);
        }
        break;
      }

      case 'burrata-prosciutto': {
        // Burrata Cheese central pouch
        const burrataGeo = new THREE.SphereGeometry(0.55, 32, 24);
        burrataGeo.scale(1, 0.78, 1);
        const burrataMat = new THREE.MeshStandardMaterial({
          color: 0xfffcf5,
          roughness: 0.25,
          metalness: 0.02,
        });
        const burrata = new THREE.Mesh(burrataGeo, burrataMat);
        burrata.position.set(0, 0.38, 0);
        burrata.castShadow = true;
        burrata.receiveShadow = true;
        foodGroup.add(burrata);

        // Burrata top knot
        const knotGeo = new THREE.TorusGeometry(0.12, 0.06, 12, 16);
        const knot = new THREE.Mesh(knotGeo, burrataMat);
        knot.rotation.x = Math.PI / 2;
        knot.position.set(0, 0.74, 0);
        foodGroup.add(knot);

        // Prosciutto ribbons draped around
        const prosciuttoMat = new THREE.MeshStandardMaterial({
          color: 0xb53535,
          roughness: 0.5,
          side: THREE.DoubleSide,
        });
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 + 0.3;
          const x = Math.cos(angle) * 0.85;
          const z = Math.sin(angle) * 0.85;

          const ribbonCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(x, 0.08, z),
            new THREE.Vector3(x * 0.7, 0.28, z * 0.7),
            new THREE.Vector3(x * 0.4, 0.15, z * 0.4),
          ]);
          const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 12, 0.14, 6, false);
          const ribbon = new THREE.Mesh(ribbonGeo, prosciuttoMat);
          ribbon.scale.set(1.5, 0.25, 1);
          ribbon.castShadow = true;
          foodGroup.add(ribbon);
        }

        // Heirloom Cherry Tomatoes (Red & Golden Yellow)
        for (let t = 0; t < 6; t++) {
          const tAngle = (t / 6) * Math.PI * 2 + 0.8;
          const tx = Math.cos(tAngle) * 0.9;
          const tz = Math.sin(tAngle) * 0.9;
          const tomatoGeo = new THREE.SphereGeometry(0.13, 16, 16);
          const isYellow = t % 2 === 0;
          const tomatoMat = new THREE.MeshStandardMaterial({
            color: isYellow ? 0xf5a623 : 0xd12828,
            roughness: 0.15,
            metalness: 0.05,
          });
          const tomato = new THREE.Mesh(tomatoGeo, tomatoMat);
          tomato.position.set(tx, 0.14, tz);
          tomato.castShadow = true;
          foodGroup.add(tomato);
        }

        // Basil Leaves
        const basilMat = new THREE.MeshStandardMaterial({
          color: 0x2e7d32,
          roughness: 0.3,
          side: THREE.DoubleSide,
        });
        for (let b = 0; b < 5; b++) {
          const bAngle = (b / 5) * Math.PI * 2 + 0.4;
          const bx = Math.cos(bAngle) * 0.65;
          const bz = Math.sin(bAngle) * 0.65;
          const leafGeo = new THREE.SphereGeometry(0.12, 8, 8);
          leafGeo.scale(1.4, 0.1, 0.8);
          const leaf = new THREE.Mesh(leafGeo, basilMat);
          leaf.position.set(bx, 0.22, bz);
          leaf.rotation.set(0.3, Math.random() * 3, 0.2);
          foodGroup.add(leaf);
        }

        // Balsamic Glaze Droplets
        const glazeMat = new THREE.MeshStandardMaterial({ color: 0x1a0905, roughness: 0.1 });
        for (let g = 0; g < 8; g++) {
          const gGeo = new THREE.SphereGeometry(0.04, 8, 8);
          gGeo.scale(1.2, 0.3, 1.2);
          const drop = new THREE.Mesh(gGeo, glazeMat);
          drop.position.set(-0.6 + Math.random() * 1.2, 0.05, -0.6 + Math.random() * 1.2);
          foodGroup.add(drop);
        }
        break;
      }

      case 'salmon-bowl': {
        // Deep Ceramic Rice Bowl
        const bowlGeo = new THREE.CylinderGeometry(1.25, 0.7, 0.55, 36, 1, true);
        const bowlMat = new THREE.MeshStandardMaterial({
          color: 0x2c3539,
          roughness: 0.4,
          metalness: 0.1,
          side: THREE.DoubleSide,
        });
        const bowl = new THREE.Mesh(bowlGeo, bowlMat);
        bowl.position.y = 0.27;
        bowl.castShadow = true;
        foodGroup.add(bowl);

        // Forbidden Black Rice base
        const riceGeo = new THREE.CylinderGeometry(1.15, 0.8, 0.2, 32);
        const riceMat = new THREE.MeshStandardMaterial({
          color: 0x201a24,
          roughness: 0.85,
        });
        const rice = new THREE.Mesh(riceGeo, riceMat);
        rice.position.y = 0.36;
        foodGroup.add(rice);

        // Salmon Cubes
        const salmonMat = new THREE.MeshStandardMaterial({
          map: salmonTex,
          color: 0xff7052,
          roughness: 0.3,
          metalness: 0.05,
        });
        for (let sc = 0; sc < 9; sc++) {
          const sGeo = new THREE.BoxGeometry(0.24, 0.2, 0.24);
          const cube = new THREE.Mesh(sGeo, salmonMat);
          const angle = (sc / 9) * Math.PI * 1.2 - 0.5;
          cube.position.set(Math.cos(angle) * 0.55, 0.5, Math.sin(angle) * 0.55);
          cube.rotation.set(Math.random() * 0.3, Math.random() * 3, Math.random() * 0.3);
          cube.castShadow = true;
          foodGroup.add(cube);
        }

        // Avocado Rosette / Slices
        const avoMat = new THREE.MeshStandardMaterial({
          color: 0x76a035,
          roughness: 0.4,
        });
        for (let a = 0; a < 6; a++) {
          const aGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.05, 12, 1, false, 0, Math.PI);
          const avo = new THREE.Mesh(aGeo, avoMat);
          avo.rotation.set(Math.PI / 2, 0, a * 0.3 + 2.2);
          avo.position.set(-0.45 + a * 0.07, 0.52, -0.3 + a * 0.05);
          foodGroup.add(avo);
        }

        // Edamame Beans
        const edaMat = new THREE.MeshStandardMaterial({ color: 0x64b82d, roughness: 0.35 });
        for (let e = 0; e < 12; e++) {
          const eGeo = new THREE.SphereGeometry(0.06, 8, 8);
          eGeo.scale(1.4, 0.9, 0.9);
          const bean = new THREE.Mesh(eGeo, edaMat);
          bean.position.set(-0.3 + Math.random() * 0.6, 0.48, 0.3 + Math.random() * 0.4);
          bean.rotation.set(Math.random(), Math.random(), Math.random());
          foodGroup.add(bean);
        }

        // Tobiko Caviar cluster
        const tobikoMat = new THREE.MeshStandardMaterial({
          color: 0xffaa00,
          roughness: 0.15,
          metalness: 0.1,
        });
        for (let tc = 0; tc < 25; tc++) {
          const tcGeo = new THREE.SphereGeometry(0.022, 6, 6);
          const roe = new THREE.Mesh(tcGeo, tobikoMat);
          roe.position.set(0.05 + Math.random() * 0.25, 0.56, -0.05 + Math.random() * 0.25);
          foodGroup.add(roe);
        }
        break;
      }

      case 'lobster-ravioli': {
        // Saffron Pasta Pillows (Ravioli)
        const pastaMat = new THREE.MeshStandardMaterial({
          color: 0xf5d061,
          roughness: 0.4,
          metalness: 0.05,
        });

        const ravioliOffsets = [
          [-0.45, 0.12, -0.35, 0.2],
          [0.4, 0.14, -0.3, -0.4],
          [-0.2, 0.16, 0.35, 0.6],
          [0.35, 0.18, 0.3, -0.2],
          [0.0, 0.24, 0.0, 0.1],
        ];

        ravioliOffsets.forEach(([rx, ry, rz, rot]) => {
          const ravGeo = new THREE.BoxGeometry(0.65, 0.14, 0.65);
          const rav = new THREE.Mesh(ravGeo, pastaMat);
          rav.position.set(rx, ry, rz);
          rav.rotation.y = rot;
          rav.castShadow = true;
          foodGroup.add(rav);

          // Crimp edges (tubes)
          const crimpGeo = new THREE.TorusGeometry(0.36, 0.03, 8, 4);
          const crimp = new THREE.Mesh(crimpGeo, pastaMat);
          crimp.rotation.x = Math.PI / 2;
          crimp.rotation.z = Math.PI / 4 + rot;
          crimp.position.set(rx, ry, rz);
          foodGroup.add(crimp);
        });

        // Lobster Medallions on top
        const lobsterMat = new THREE.MeshStandardMaterial({
          color: 0xd63228,
          roughness: 0.3,
          metalness: 0.08,
        });
        for (let l = 0; l < 3; l++) {
          const lGeo = new THREE.CylinderGeometry(0.2, 0.22, 0.14, 16);
          const lob = new THREE.Mesh(lGeo, lobsterMat);
          lob.position.set(-0.2 + l * 0.25, 0.34 + l * 0.03, -0.1 + l * 0.15);
          lob.rotation.set(0.2, 0.4 * l, 0.1);
          lob.castShadow = true;
          foodGroup.add(lob);
        }

        // Shaved Black Truffle chips
        const truffleMat = new THREE.MeshStandardMaterial({
          color: 0x1f1a18,
          roughness: 0.6,
          side: THREE.DoubleSide,
        });
        for (let tr = 0; tr < 6; tr++) {
          const trGeo = new THREE.CircleGeometry(0.12, 8);
          const truf = new THREE.Mesh(trGeo, truffleMat);
          truf.position.set(-0.35 + Math.random() * 0.7, 0.38 + tr * 0.02, -0.3 + Math.random() * 0.6);
          truf.rotation.set(Math.PI / 2 + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, Math.random() * 3);
          foodGroup.add(truf);
        }

        // Crispy Sage Leaves
        const sageMat = new THREE.MeshStandardMaterial({ color: 0x3d613e, roughness: 0.5 });
        for (let sg = 0; sg < 4; sg++) {
          const sgGeo = new THREE.SphereGeometry(0.14, 8, 8);
          sgGeo.scale(1.8, 0.08, 0.6);
          const sage = new THREE.Mesh(sgGeo, sageMat);
          sage.position.set(0.3 - sg * 0.2, 0.36 + sg * 0.02, 0.2 - sg * 0.1);
          sage.rotation.set(0.2, sg * 1.2, 0.3);
          foodGroup.add(sage);
        }
        break;
      }

      case 'matcha-lava': {
        // Matcha Cake Ring
        const cakeGeo = new THREE.CylinderGeometry(0.65, 0.75, 0.6, 32);
        const cakeMat = new THREE.MeshStandardMaterial({
          color: 0x3b6e22,
          roughness: 0.75,
        });
        const cake = new THREE.Mesh(cakeGeo, cakeMat);
        cake.position.set(0.1, 0.3, -0.1);
        cake.castShadow = true;
        foodGroup.add(cake);

        // Molten Flowing Core dripping forward
        const flowGeo = new THREE.SphereGeometry(0.22, 16, 16);
        flowGeo.scale(1.8, 0.6, 1.4);
        const flowMat = new THREE.MeshStandardMaterial({
          color: 0x579c29,
          roughness: 0.15,
          metalness: 0.05,
        });
        const flow = new THREE.Mesh(flowGeo, flowMat);
        flow.position.set(0.1, 0.1, 0.45);
        foodGroup.add(flow);

        // White Chocolate Drizzle
        const drizzleMat = new THREE.MeshStandardMaterial({ color: 0xfffcf0, roughness: 0.2 });
        const drizzleGeo = new THREE.TorusGeometry(0.35, 0.03, 8, 24, Math.PI * 1.2);
        const drizzle = new THREE.Mesh(drizzleGeo, drizzleMat);
        drizzle.rotation.x = Math.PI / 2;
        drizzle.position.set(0.1, 0.61, -0.1);
        foodGroup.add(drizzle);

        // Vanilla Bean Gelato Scoop
        const gelatoGeo = new THREE.SphereGeometry(0.35, 24, 24);
        const gelatoMat = new THREE.MeshStandardMaterial({
          color: 0xfffae6,
          roughness: 0.35,
        });
        const gelato = new THREE.Mesh(gelatoGeo, gelatoMat);
        gelato.position.set(-0.7, 0.32, 0.2);
        gelato.castShadow = true;
        foodGroup.add(gelato);

        // Freeze-Dried Raspberry Crumbs
        const berryMat = new THREE.MeshStandardMaterial({ color: 0x9e132c, roughness: 0.7 });
        for (let b = 0; b < 18; b++) {
          const bGeo = new THREE.DodecahedronGeometry(0.03 + Math.random() * 0.03);
          const crumb = new THREE.Mesh(bGeo, berryMat);
          crumb.position.set(-0.8 + Math.random() * 1.6, 0.05, -0.6 + Math.random() * 1.2);
          foodGroup.add(crumb);
        }
        break;
      }

      case 'old-fashioned': {
        // Heavy Rock Crystal Glass
        const glassGeo = new THREE.CylinderGeometry(0.65, 0.58, 1.1, 32, 1, true);
        const glassMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.05,
          transmission: 0.95,
          thickness: 0.6,
          ior: 1.52,
          transparent: true,
          opacity: 0.85,
        });
        const glass = new THREE.Mesh(glassGeo, glassMat);
        glass.position.set(0, 0.58, 0);
        glass.castShadow = true;
        foodGroup.add(glass);

        // Amber Bourbon Liquid
        const liquidGeo = new THREE.CylinderGeometry(0.6, 0.55, 0.6, 32);
        const liquidMat = new THREE.MeshPhysicalMaterial({
          color: 0xd97724,
          roughness: 0.1,
          transmission: 0.75,
          thickness: 0.8,
          ior: 1.34,
        });
        const liquid = new THREE.Mesh(liquidGeo, liquidMat);
        liquid.position.set(0, 0.38, 0);
        foodGroup.add(liquid);

        // Large Clear Ice Sphere inside
        const iceGeo = new THREE.SphereGeometry(0.36, 24, 24);
        const iceMat = new THREE.MeshPhysicalMaterial({
          color: 0xf0f8ff,
          roughness: 0.08,
          transmission: 0.92,
          thickness: 0.5,
          ior: 1.31,
        });
        const ice = new THREE.Mesh(iceGeo, iceMat);
        ice.position.set(0, 0.46, 0);
        foodGroup.add(ice);

        // Dehydrated Blood Orange Wheel floating
        const orangeGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24);
        const orangeMat = new THREE.MeshStandardMaterial({
          color: 0xd94411,
          roughness: 0.45,
        });
        const orange = new THREE.Mesh(orangeGeo, orangeMat);
        orange.rotation.set(0.4, 0.5, 0.2);
        orange.position.set(0.12, 0.75, 0.08);
        foodGroup.add(orange);

        // Luxardo Maraschino Cherry
        const cherryGeo = new THREE.SphereGeometry(0.12, 16, 16);
        const cherryMat = new THREE.MeshStandardMaterial({
          color: 0x3d070b,
          roughness: 0.2,
        });
        const cherry = new THREE.Mesh(cherryGeo, cherryMat);
        cherry.position.set(-0.25, 0.72, 0.2);
        foodGroup.add(cherry);

        // Glass Smoking Cloche (Dome)
        const domeGeo = new THREE.SphereGeometry(1.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
        const domeMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.1,
          transmission: 0.88,
          thickness: 0.4,
          transparent: true,
          opacity: 0.4,
        });
        const dome = new THREE.Mesh(domeGeo, domeMat);
        dome.position.set(0, 0.05, 0);
        foodGroup.add(dome);

        // Cloche Handle Knob
        const handleGeo = new THREE.SphereGeometry(0.12, 16, 16);
        const handleMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });
        const handle = new THREE.Mesh(handleGeo, handleMat);
        handle.position.set(0, 1.25, 0);
        foodGroup.add(handle);
        break;
      }
    }

    // Dynamic Add-ons in 3D (e.g. extra truffle, butter, lobster)
    if (activeAddons.some(a => a.toLowerCase().includes('truffle'))) {
      const extraTruffleMat = new THREE.MeshStandardMaterial({ color: 0x151211, roughness: 0.65 });
      for (let et = 0; et < 4; et++) {
        const etGeo = new THREE.CircleGeometry(0.15, 8);
        const etMesh = new THREE.Mesh(etGeo, extraTruffleMat);
        etMesh.position.set(0.4 - et * 0.25, 0.5 + et * 0.04, 0.2 - et * 0.15);
        etMesh.rotation.set(Math.PI / 2 + 0.2, 0.3, Math.random() * 2);
        foodGroup.add(etMesh);
      }
    }
  }, [createProceduralTextures, activeAddons]);

  // Initial Scene Setup
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 2.2, 3.8);
    camera.lookAt(0, 0.3, 0);
    cameraRef.current = camera;

    // 3. Renderer with shadow map & anti-aliasing
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    // Clear container
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Lighting Rig
    const mainSpot = new THREE.SpotLight(0xfff4e0, 2.8);
    mainSpot.position.set(2.5, 4.5, 2.5);
    mainSpot.angle = Math.PI / 4;
    mainSpot.penumbra = 0.6;
    mainSpot.castShadow = true;
    mainSpot.shadow.mapSize.width = 1024;
    mainSpot.shadow.mapSize.height = 1024;
    mainSpot.shadow.bias = -0.0008;
    scene.add(mainSpot);

    const ambient = new THREE.AmbientLight(0xffeedd, 0.9);
    scene.add(ambient);

    const fillPoint = new THREE.PointLight(0xffecd2, 1.2, 8);
    fillPoint.position.set(-2.5, 2.0, -1.5);
    scene.add(fillPoint);

    const rimLight = new THREE.DirectionalLight(0xffe4b5, 1.0);
    rimLight.position.set(0, 3.0, -3.0);
    scene.add(rimLight);

    const candleFlicker = new THREE.PointLight(0xff8822, 0, 4);
    candleFlicker.position.set(0, 0.5, 1.2);
    scene.add(candleFlicker);

    lightsRef.current = { mainSpot, ambient, fillPoint, rimLight, candleFlicker };

    // 5. Food Group (scaled and animated)
    const foodGroup = new THREE.Group();
    scene.add(foodGroup);
    foodGroupRef.current = foodGroup;

    buildDishModel(menuItem.modelKey, foodGroup);

    // 6. Steam / Smoke Particles
    const particleCount = 45;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const opacities = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.8;
      positions[i * 3 + 1] = 0.4 + Math.random() * 1.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.8;
      opacities[i] = Math.random();
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Particle Canvas Texture
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 64;
    pCanvas.height = 64;
    const pctx = pCanvas.getContext('2d')!;
    const grad = pctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,0.7)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    pctx.fillStyle = grad;
    pctx.fillRect(0, 0, 64, 64);
    const particleTex = new THREE.CanvasTexture(pCanvas);

    const particleMat = new THREE.PointsMaterial({
      size: 0.4,
      map: particleTex,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const steamParticles = new THREE.Points(particleGeo, particleMat);
    scene.add(steamParticles);
    steamParticlesRef.current = steamParticles;

    // 7. Render Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth rotation interpolation
      rotationRef.current.x += (targetRotationRef.current.x - rotationRef.current.x) * 0.08;
      rotationRef.current.y += (targetRotationRef.current.y - rotationRef.current.y) * 0.08;
      zoomRef.current += (targetZoomRef.current - zoomRef.current) * 0.08;

      if (foodGroupRef.current) {
        foodGroupRef.current.rotation.y = rotationRef.current.y;
        foodGroupRef.current.rotation.x = rotationRef.current.x;
      }

      if (cameraRef.current) {
        cameraRef.current.position.z = zoomRef.current;
      }

      // Steam Particle Animation
      if (steamParticlesRef.current && showSteam) {
        steamParticlesRef.current.visible = true;
        const posAttr = steamParticlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const posArray = posAttr.array as Float32Array;

        for (let i = 0; i < particleCount; i++) {
          posArray[i * 3 + 1] += 0.008; // Rise
          posArray[i * 3] += Math.sin(elapsedTime * 2 + i) * 0.002; // Sway
          posArray[i * 3 + 2] += Math.cos(elapsedTime * 2 + i) * 0.002;

          // Reset if too high
          if (posArray[i * 3 + 1] > 2.0) {
            posArray[i * 3 + 1] = 0.4;
            posArray[i * 3] = (Math.random() - 0.5) * 0.7;
            posArray[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
          }
        }
        posAttr.needsUpdate = true;
      } else if (steamParticlesRef.current) {
        steamParticlesRef.current.visible = false;
      }

      // Candlelight subtle flicker simulation
      if (lightsRef.current?.candleFlicker && lightingMode === 'candlelight') {
        const flicker = Math.sin(elapsedTime * 12) * 0.3 + Math.cos(elapsedTime * 23) * 0.2;
        lightsRef.current.candleFlicker.intensity = Math.max(0.6, 1.6 + flicker);
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize Observer
    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [buildDishModel, menuItem.modelKey, showSteam, lightingMode]);

  // Update Dish Model when menuItem changes
  useEffect(() => {
    if (foodGroupRef.current) {
      buildDishModel(menuItem.modelKey, foodGroupRef.current);
    }
  }, [menuItem.modelKey, buildDishModel]);

  // Update Portion Scale
  useEffect(() => {
    if (foodGroupRef.current) {
      foodGroupRef.current.scale.set(portionScale, portionScale, portionScale);
    }
  }, [portionScale]);

  // Update Lighting Presets
  useEffect(() => {
    if (!lightsRef.current) return;
    const { mainSpot, ambient, fillPoint, rimLight, candleFlicker } = lightsRef.current;
    const baseMult = lightIntensity;

    switch (lightingMode) {
      case 'warm-bistro':
        mainSpot.color.setHex(0xfff0db);
        mainSpot.intensity = 2.8 * baseMult;
        ambient.color.setHex(0xffdfc4);
        ambient.intensity = 0.85 * baseMult;
        fillPoint.color.setHex(0xffd8b4);
        fillPoint.intensity = 1.2 * baseMult;
        rimLight.color.setHex(0xffdfa4);
        rimLight.intensity = 1.0 * baseMult;
        if (candleFlicker) candleFlicker.intensity = 0;
        break;

      case 'candlelight':
        mainSpot.color.setHex(0xff9944);
        mainSpot.intensity = 0.9 * baseMult;
        ambient.color.setHex(0x551105);
        ambient.intensity = 0.35 * baseMult;
        fillPoint.color.setHex(0xff6611);
        fillPoint.intensity = 0.8 * baseMult;
        rimLight.color.setHex(0xffaa44);
        rimLight.intensity = 0.6 * baseMult;
        if (candleFlicker) candleFlicker.intensity = 1.8 * baseMult;
        break;

      case 'golden-hour':
        mainSpot.color.setHex(0xffbb55);
        mainSpot.intensity = 3.2 * baseMult;
        ambient.color.setHex(0x88bbff);
        ambient.intensity = 0.6 * baseMult;
        fillPoint.color.setHex(0xff8833);
        fillPoint.intensity = 1.5 * baseMult;
        rimLight.color.setHex(0xffcc66);
        rimLight.intensity = 1.8 * baseMult;
        if (candleFlicker) candleFlicker.intensity = 0;
        break;

      case 'studio-spotlight':
        mainSpot.color.setHex(0xffffff);
        mainSpot.intensity = 3.6 * baseMult;
        ambient.color.setHex(0xdddddd);
        ambient.intensity = 0.5 * baseMult;
        fillPoint.color.setHex(0xffffff);
        fillPoint.intensity = 1.6 * baseMult;
        rimLight.color.setHex(0xffffff);
        rimLight.intensity = 1.4 * baseMult;
        if (candleFlicker) candleFlicker.intensity = 0;
        break;

      case 'daylight':
        mainSpot.color.setHex(0xfdfefe);
        mainSpot.intensity = 2.4 * baseMult;
        ambient.color.setHex(0xeef6ff);
        ambient.intensity = 1.2 * baseMult;
        fillPoint.color.setHex(0xf0f7ff);
        fillPoint.intensity = 1.0 * baseMult;
        rimLight.color.setHex(0xffffff);
        rimLight.intensity = 0.8 * baseMult;
        if (candleFlicker) candleFlicker.intensity = 0;
        break;
    }
  }, [lightingMode, lightIntensity]);

  // Touch & Mouse Orbit Interaction Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;

    targetRotationRef.current.y += deltaX * 0.012;
    targetRotationRef.current.x = Math.max(-0.2, Math.min(1.2, targetRotationRef.current.x + deltaY * 0.012));

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    targetZoomRef.current = Math.max(2.2, Math.min(5.5, targetZoomRef.current + e.deltaY * 0.003));
  };

  // Touch Support for mobile / iPad table viewing
  const touchStartRef = useRef<{ x: number; y: number; dist?: number }>({ x: 0, y: 0 });

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchStartRef.current.dist = dist;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const deltaX = e.touches[0].clientX - touchStartRef.current.x;
      const deltaY = e.touches[0].clientY - touchStartRef.current.y;

      targetRotationRef.current.y += deltaX * 0.012;
      targetRotationRef.current.x = Math.max(-0.2, Math.min(1.2, targetRotationRef.current.x + deltaY * 0.012));

      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2 && touchStartRef.current.dist) {
      const currentDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const pinchDelta = (touchStartRef.current.dist - currentDist) * 0.01;
      targetZoomRef.current = Math.max(2.2, Math.min(5.5, targetZoomRef.current + pinchDelta));
      touchStartRef.current.dist = currentDist;
    }
  };

  return (
    <div
      id="three-food-scene-container"
      className="relative w-full h-full select-none cursor-grab active:cursor-grabbing overflow-hidden"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    >
      {/* 3D WebGL Canvas Mount */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Surface Tracking Reticle Overlay (Simulated AR plane anchors) */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="relative w-72 h-72 border border-dashed border-amber-400/30 rounded-full animate-[spin_20s_linear_infinite] flex items-center justify-center">
          <div className="w-48 h-48 border border-amber-300/20 rounded-full" />
          <div className="absolute top-0 w-2 h-2 bg-amber-400 rounded-full" />
          <div className="absolute bottom-0 w-2 h-2 bg-amber-400 rounded-full" />
          <div className="absolute left-0 w-2 h-2 bg-amber-400 rounded-full" />
          <div className="absolute right-0 w-2 h-2 bg-amber-400 rounded-full" />
        </div>
      </div>

      {/* Interactive 3D Hotspot Markers */}
      {showHotspots && (
        <div className="absolute inset-0 pointer-events-none">
          {menuItem.ingredients.map((ing, idx) => {
            // Projected screen hotspot coordinates approximation based on angles
            const screenPositions = [
              { left: '48%', top: '44%' },
              { left: '68%', top: '52%' },
              { left: '32%', top: '58%' },
              { left: '60%', top: '36%' },
            ];
            const pos = screenPositions[idx % screenPositions.length];
            const isHovered = hoveredHotspot === ing.name;

            return (
              <div
                key={ing.name}
                id={`hotspot-${idx}`}
                style={{ left: pos.left, top: pos.top }}
                className="absolute pointer-events-auto -translate-x-1/2 -translate-y-1/2 z-20 group"
                onMouseEnter={() => setHoveredHotspot(ing.name)}
                onMouseLeave={() => setHoveredHotspot(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot?.(ing);
                }}
              >
                {/* Pulsing Pin Marker */}
                <button
                  type="button"
                  className="relative flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/90 text-zinc-950 font-bold text-xs shadow-lg shadow-amber-500/30 backdrop-blur-sm border border-amber-300 hover:scale-125 transition-transform"
                >
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-60" />
                  {idx + 1}
                </button>

                {/* Hotspot Floating Tooltip Card */}
                {isHovered && (
                  <div className="absolute left-1/2 bottom-full mb-3 -translate-x-1/2 w-64 p-3.5 bg-zinc-900/95 border border-amber-500/40 rounded-xl shadow-2xl backdrop-blur-md text-left z-30 pointer-events-none transition-all duration-200 animate-in fade-in zoom-in-95">
                    <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-xs tracking-wider uppercase">
                      <span>✦ Provenance Spotlight</span>
                    </div>
                    <h4 className="text-white font-medium text-sm mt-0.5">{ing.name}</h4>
                    <p className="text-amber-200/80 text-xs font-mono mt-0.5">{ing.origin}</p>
                    <p className="text-zinc-300 text-xs mt-1.5 line-clamp-2 leading-relaxed">
                      {ing.description}
                    </p>
                    <div className="mt-2 pt-1.5 border-t border-zinc-800 text-[11px] text-amber-400/90 flex items-center justify-between">
                      <span>Click for Full Story</span>
                      <span>→</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Orbit & Interaction Assist Hint */}
      <div className="absolute bottom-4 left-4 pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-950/70 border border-zinc-800 backdrop-blur-md text-xs text-zinc-400">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>Drag to orbit 360° • Scroll to zoom</span>
      </div>
    </div>
  );
};
