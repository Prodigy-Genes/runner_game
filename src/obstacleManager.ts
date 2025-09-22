/**
 * ObstacleManager - spawns and updates obstacles in lanes
 * Manages obstacle creation, movement, and cleanup
 */

import { MeshBuilder, Scene, StandardMaterial, Color3, AbstractMesh, Vector3 } from "babylonjs";

/**
 * ObstacleManager - spawns and updates obstacles in lanes
 */
export class ObstacleManager {
  private scene: Scene;
  private obstacles: AbstractMesh[] = [];
  private spawnZ: number = 30; // where to spawn obstacles relative to player
  private spawnInterval: number = 10; // how far apart obstacles spawn
  private lastSpawnZ: number = 0;

  // Materials for different obstacle types
  private obstacleMaterial!: StandardMaterial;
  private powerUpMaterial!: StandardMaterial;

  constructor(scene: Scene) {
    this.scene = scene;
    this.createMaterials();
    console.log("✅ ObstacleManager initialized");
  }

  /**
   * Create materials for obstacles
   */
  private createMaterials(): void {
    // Red obstacle material
    this.obstacleMaterial = new StandardMaterial("obstacleMat", this.scene);
    this.obstacleMaterial.diffuseColor = new Color3(1.0, 0.1, 0.1); // Bright red
    this.obstacleMaterial.emissiveColor = new Color3(0.3, 0.0, 0.0); // Red glow
    this.obstacleMaterial.specularColor = new Color3(0.8, 0.2, 0.2); // Shiny red

    // Green power-up material (for future use)
    this.powerUpMaterial = new StandardMaterial("powerUpMat", this.scene);
    this.powerUpMaterial.diffuseColor = new Color3(0.1, 1.0, 0.1); // Bright green
    this.powerUpMaterial.emissiveColor = new Color3(0.0, 0.3, 0.0); // Green glow
    this.powerUpMaterial.specularColor = new Color3(0.2, 0.8, 0.2); // Shiny green
  }

  /**
   * Called every frame to maybe spawn new obstacles and clean old ones
   */
  public update(playerZ: number): void {
    // Spawn new obstacle ahead of player if far enough
    if (playerZ - this.lastSpawnZ > this.spawnInterval) {
      this.spawnObstacle(playerZ + this.spawnZ);
      this.lastSpawnZ = playerZ;
    }

    // Remove old obstacles behind player
    this.obstacles = this.obstacles.filter((obs) => {
      if (obs.position.z < playerZ - 20) { // Increased cleanup distance
        obs.dispose();
        return false;
      }
      return true;
    });
  }

  /**
   * Creates an obstacle at a random lane
   */
  private spawnObstacle(z: number): void {
    console.log("🚧 Spawning obstacle at z:", z);
    
    const lanes = [-2, 0, 2];
    const laneX = lanes[Math.floor(Math.random() * lanes.length)];

    // Create a more interesting obstacle shape
    const box = MeshBuilder.CreateBox(
      "obstacle", 
      { 
        width: 1.5, 
        height: 1.5, 
        depth: 1.5 
      }, 
      this.scene
    );
    
    box.position = new Vector3(laneX, 0.75, z);
    box.material = this.obstacleMaterial;

    // Add some rotation for visual interest
    box.rotation.y = Math.random() * Math.PI * 2;

    this.obstacles.push(box);
  }

  /**
   * Checks if player collides with any obstacle
   */
  public checkCollision(playerMesh: AbstractMesh): boolean {
    for (const obs of this.obstacles) {
      if (playerMesh.intersectsMesh(obs, false)) {
        console.log("💥 Collision detected!");
        return true;
      }
    }
    return false;
  }

  /**
   * Reset obstacle manager (clear all obstacles)
   */
  public reset(): void {
    // Dispose of all existing obstacles
    this.obstacles.forEach(obs => obs.dispose());
    this.obstacles = [];
    this.lastSpawnZ = 0;
    console.log("🔄 ObstacleManager reset");
  }

  /**
   * Get current obstacle count (for debugging)
   */
  public getObstacleCount(): number {
    return this.obstacles.length;
  }

  /**
   * Dispose of all resources
   */
  public dispose(): void {
    this.reset();
    if (this.obstacleMaterial) {
      this.obstacleMaterial.dispose();
    }
    if (this.powerUpMaterial) {
      this.powerUpMaterial.dispose();
    }
    console.log("🧹 ObstacleManager disposed");
  }
}