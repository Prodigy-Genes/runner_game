/**
 * Environment creation and management
 * Creates the ground tiles, lighting, and manages tile recycling
 */

import { HemisphericLight, MeshBuilder, Scene, Vector3, StandardMaterial, Color3, DirectionalLight } from "babylonjs";

/**
 * Creates the environment (ground, lighting, etc.)
 */
export function createEnvironment(scene: Scene) {
  // Create lighting
  setupLighting(scene);
  
  // Create ground material with vibrant green color
  const groundMat = new StandardMaterial("groundMat", scene);
  groundMat.diffuseColor = new Color3(0.2, 0.8, 0.2); // Bright green
  groundMat.specularColor = new Color3(0.1, 0.1, 0.1); // Low reflectivity

  const tiles = [];
  const tileLength = 50;

  // Create more tiles for better continuity
  for (let i = 0; i < 6; i++) {
    const ground = MeshBuilder.CreateGround(
      "ground" + i,
      { width: 6, height: tileLength },
      scene
    );
    ground.material = groundMat;
    ground.position.z = -i * tileLength; // stack in front
    tiles.push(ground);
  }

  console.log("✅ Environment created with", tiles.length, "tiles");
  
  return { tiles, tileLength };
}

/**
 * Setup scene lighting for better visibility
 */
function setupLighting(scene: Scene): void {
  // Ambient light for overall illumination
  const hemisphericLight = new HemisphericLight("hemisphericLight", new Vector3(0, 1, 0), scene);
  hemisphericLight.intensity = 0.8;
  hemisphericLight.diffuse = new Color3(1, 1, 1); // White light
  hemisphericLight.specular = new Color3(0.5, 0.5, 0.5); // Subtle specular

  // Directional light for shadows and depth
  const directionalLight = new DirectionalLight("directionalLight", new Vector3(-1, -1, -1), scene);
  directionalLight.intensity = 0.5;
  directionalLight.diffuse = new Color3(1, 0.9, 0.8); // Slightly warm light
  
  console.log("✅ Lighting setup complete");
}