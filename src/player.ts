/**
 * Player class - controls player character and movement
 * Handles player movement between lanes and forward motion
 */

import { MeshBuilder, Scene, Vector3, StandardMaterial, Color3, ArcFollowCamera, Mesh } from "babylonjs";

/**
 * Player class - manages the player character
 */
export class Player {
  private mesh!: Mesh;
  private speed: number = 0.1; // forward speed
  private scene: Scene;

  // Lane management
  private currentLane: number = 0; // -1 = left, 0 = middle, 1 = right
  private readonly laneOffset: number = 2; // distance between lanes
  private readonly laneSpeed: number = 0.2; // how fast to slide into lane

  constructor(scene: Scene) {
    this.scene = scene;
    this.createPlayerMesh();
    this.setupCamera();
    this.setupControls();
    
    console.log("✅ Player created successfully");
  }

  /**
   * Create the player mesh and material
   */
  private createPlayerMesh(): void {
    // Create player mesh (a box for now)
    this.mesh = MeshBuilder.CreateBox("player", { size: 1 }, this.scene);
    this.mesh.position.y = 0.5;
    this.mesh.position.x = 0; // start in middle lane
    this.mesh.position.z = 0; // start at origin

    // Add a vibrant blue material
    const mat = new StandardMaterial("playerMat", this.scene);
    mat.diffuseColor = new Color3(0.2, 0.6, 1.0); // Bright blue
    mat.emissiveColor = new Color3(0.1, 0.3, 0.5); // Add some glow
    mat.specularColor = new Color3(0.8, 0.8, 0.8); // Shiny surface
    this.mesh.material = mat;
  }

  /**
   * Setup the camera to follow the player
   */
  private setupCamera(): void {
    // Attach a follow camera
    const camera = new ArcFollowCamera("camera", Math.PI / 2, Math.PI / 4, 10, this.mesh, this.scene);
    camera.attachControl(this.scene.getEngine().getRenderingCanvas(), true);
  }

  /**
   * Setup keyboard controls (will be overridden by game controller)
   */
  private setupControls(): void {
    // Basic keyboard controls - these will be handled by the Game class instead
    window.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
        this.moveLeft();
      } else if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        this.moveRight();
      }
    });
  }

  /**
   * Called every frame to update player position
   */
  public update(): void {
    // Move forward on Z-axis
    this.mesh.position.z += this.speed;

    // Smoothly interpolate toward target lane X position
    const targetX = this.currentLane * this.laneOffset;
    this.mesh.position.x += (targetX - this.mesh.position.x) * this.laneSpeed;
  }

  /**
   * Get the player's mesh for collision detection
   */
  public getMesh(): Mesh {
    return this.mesh;
  }

  /**
   * Get the player's Z position (forward distance)
   */
  public getZ(): number {
    return this.mesh.position.z;
  }

  /**
   * Get the player's full position vector
   */
  public getPosition(): Vector3 {
    return this.mesh.position.clone();
  }

  /**
   * Move one lane left (if possible) - PUBLIC method
   */
  public moveLeft(): void {
    if (this.currentLane < 1) {
      this.currentLane += 1;
      console.log(`🏃 Player moved to lane: ${this.currentLane}`);
    }
  }

  /**
   * Move one lane right (if possible) - PUBLIC method
   */
  public moveRight(): void {
    if (this.currentLane > -1) {
      this.currentLane -= 1;
      console.log(`🏃 Player moved to lane: ${this.currentLane}`);
    }
  }

  /**
   * Get current lane position
   */
  public getCurrentLane(): number {
    return this.currentLane;
  }

  /**
   * Reset player to starting position
   */
  public reset(): void {
    this.mesh.position = new Vector3(0, 0.5, 0);
    this.currentLane = 0;
    console.log("🔄 Player reset to starting position");
  }

  /**
   * Set player speed (for game speed increases)
   */
  public setSpeed(newSpeed: number): void {
    this.speed = newSpeed;
  }

  /**
   * Get current player speed
   */
  public getSpeed(): number {
    return this.speed;
  }

  /**
   * Dispose of player resources
   */
  public dispose(): void {
    if (this.mesh) {
      this.mesh.dispose();
    }
  }
}