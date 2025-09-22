/**
 * Main Game Controller
 * Manages the Babylon.js engine, scene, and coordinates all game components
 */

import { Engine, Scene } from "babylonjs";
import { Player } from "./player";
import { createEnvironment } from "./environment";
import { ObstacleManager } from "./obstacleManager";

/**
 * Game states enumeration
 */
export enum GameState {
  LOADING = "loading",
  PLAYING = "playing",
  PAUSED = "paused",
  GAME_OVER = "game_over"
}

/**
 * Main Game class - orchestrates all game components
 */
export class Game {
  // Babylon.js core
  private engine!: Engine;
  private scene!: Scene;
  
  // Game components
  private player!: Player;
  private environment: any; // Will be properly typed later
  private obstacleManager!: ObstacleManager;
  
  // Game state
  private currentState: GameState = GameState.LOADING;
  private score: number = 0;
  private gameSpeed: number = 1.0;
  private isPaused: boolean = false;
  
  // Game configuration
  private readonly SCORE_INCREMENT = 10;
  private readonly SPEED_INCREMENT = 0.1;
  private readonly SPEED_INCREASE_INTERVAL = 500; // Every 500 points
  private readonly MAX_SPEED = 3.0;

  constructor(private canvas: HTMLCanvasElement) {
    this.initializeEngine();
    this.setupScene();
    this.initializeComponents();
    this.startGameLoop();
    this.setupEventListeners();
    
    // Start the game
    this.setState(GameState.PLAYING);
    
    console.log("🎮 Game instance created successfully");
  }

  /**
   * Initialize the Babylon.js engine
   */
  private initializeEngine(): void {
    try {
      this.engine = new Engine(this.canvas, true, {
        preserveDrawingBuffer: true,
        stencil: true,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
      });
      
      console.log("✅ Babylon.js engine initialized");
    } catch (error) {
      console.error("❌ Failed to initialize engine:", error);
      throw error;
    }
  }

  /**
   * Setup the main scene
   */
  private setupScene(): void {
    this.scene = new Scene(this.engine);
    
    console.log("✅ Scene created");
  }

  /**
   * Initialize all game components
   */
  private initializeComponents(): void {
    try {
      // Initialize environment (ground, lighting, etc.)
      this.environment = createEnvironment(this.scene);
      
      // Initialize player
      this.player = new Player(this.scene);
      
      // Initialize obstacle manager
      this.obstacleManager = new ObstacleManager(this.scene);
      
      console.log("✅ All game components initialized");
    } catch (error) {
      console.error("❌ Failed to initialize components:", error);
      throw error;
    }
  }

  /**
   * Start the main game loop
   */
  private startGameLoop(): void {
    this.engine.runRenderLoop(() => {
      if (this.currentState === GameState.PLAYING && !this.isPaused) {
        this.update();
      }
      this.scene.render();
    });
    
    console.log("✅ Game loop started");
  }

  /**
   * Main update loop - called every frame during gameplay
   */
  private update(): void {
    if (this.currentState !== GameState.PLAYING) return;

    // Update game components
    this.player.update();
    this.obstacleManager.update(this.player.getZ());

    // Recycle ground tiles (from environment) - IMPROVED LOOPING
    if (this.environment && this.environment.tiles) {
      const playerZ = this.player.getZ();
      const tileLength = this.environment.tileLength;
      const totalLength = this.environment.tiles.length * tileLength;

      for (const ground of this.environment.tiles) {
        // If tile is too far behind player, move it to the front
        if (playerZ - ground.position.z > tileLength * 2) {
          // Find the furthest forward tile
          const maxZ = Math.min(...this.environment.tiles.map((tile: any) => tile.position.z));
          ground.position.z = maxZ - tileLength;
        }
      }
    }

    // Update score based on distance traveled
    this.updateScore();

    // Check for collisions
    if (this.obstacleManager.checkCollision(this.player.getMesh())) {
      this.gameOver();
      return;
    }

    // Update UI elements
    this.updateUI();
  }

  /**
   * Update the game score and speed
   */
  private updateScore(): void {
    // Increment score based on distance traveled
    this.score += this.SCORE_INCREMENT * this.gameSpeed;

    // Increase game speed every X points
    if (this.score > 0 && this.score % this.SPEED_INCREASE_INTERVAL === 0) {
      if (this.gameSpeed < this.MAX_SPEED) {
        this.gameSpeed = Math.min(this.gameSpeed + this.SPEED_INCREMENT, this.MAX_SPEED);
        console.log(`🚀 Speed increased to ${this.gameSpeed.toFixed(1)}x`);
      }
    }
  }

  /**
   * Update UI elements
   */
  private updateUI(): void {
    // Update score display
    const scoreElement = document.getElementById('scoreValue');
    if (scoreElement) {
      scoreElement.textContent = this.getScore().toString();
    }

    // Update speed display
    const speedElement = document.getElementById('speedValue');
    if (speedElement) {
      speedElement.textContent = this.gameSpeed.toFixed(1);
    }
  }

  /**
   * Handle game over state
   */
  private gameOver(): void {
    console.log("💀 Game Over! Final Score:", this.getScore());
    
    this.setState(GameState.GAME_OVER);
    
    // Show game over screen
    const gameOverScreen = document.getElementById('gameOverScreen');
    const finalScoreElement = document.getElementById('finalScore');
    
    if (gameOverScreen && finalScoreElement) {
      finalScoreElement.textContent = this.getScore().toString();
      gameOverScreen.style.display = 'block';
    }
  }

  /**
   * Restart the game
   */
  public restart(): void {
    console.log("🔄 Restarting game...");
    
    // Reset game state
    this.score = 0;
    this.gameSpeed = 1.0;
    
    // Dispose of old components properly
    if (this.obstacleManager) {
      this.obstacleManager.reset();
    }
    
    if (this.player) {
      this.player.reset();
    }
    
    // Hide game over screen
    const gameOverScreen = document.getElementById('gameOverScreen');
    if (gameOverScreen) {
      gameOverScreen.style.display = 'none';
    }
    
    // Start playing again
    this.setState(GameState.PLAYING);
    
    console.log("✅ Game restarted successfully");
  }

  /**
   * Pause the game
   */
  public pause(): void {
    if (this.currentState === GameState.PLAYING) {
      this.isPaused = true;
      console.log("⏸️ Game paused");
    }
  }

  /**
   * Resume the game
   */
  public resume(): void {
    if (this.currentState === GameState.PLAYING) {
      this.isPaused = false;
      console.log("▶️ Game resumed");
    }
  }

  /**
   * Handle window resize
   */
  public handleResize(): void {
    this.engine.resize();
  }

  /**
   * Set the current game state
   */
  private setState(newState: GameState): void {
    const oldState = this.currentState;
    this.currentState = newState;
    
    console.log(`🎮 Game state changed: ${oldState} → ${newState}`);
  }

  /**
   * Setup event listeners for game controls
   */
  private setupEventListeners(): void {
    // Keyboard controls
    window.addEventListener("keydown", (event) => {
      if (this.currentState !== GameState.PLAYING) return;

      switch (event.code) {
        case "ArrowLeft":
        case "KeyA":
          event.preventDefault();
          this.player.moveLeft();
          break;
          
        case "ArrowRight":
        case "KeyD":
          event.preventDefault();
          this.player.moveRight();
          break;
          
        case "Space":
          event.preventDefault();
          if (this.isPaused) {
            this.resume();
          } else {
            this.pause();
          }
          break;
      }
    });

    // Touch controls for mobile
    let touchStartX: number = 0;
    
    this.canvas.addEventListener("touchstart", (event) => {
      event.preventDefault();
      touchStartX = event.touches[0].clientX;
    });

    this.canvas.addEventListener("touchend", (event) => {
      event.preventDefault();
      if (this.currentState !== GameState.PLAYING) return;

      const touchEndX = event.changedTouches[0].clientX;
      const diff = touchEndX - touchStartX;
      
      if (Math.abs(diff) > 50) { // Minimum swipe distance
        if (diff > 0) {
          this.player.moveRight();
        } else {
          this.player.moveLeft();
        }
      }
    });

    console.log("✅ Event listeners setup complete");
  }

  /**
   * Get current game state
   */
  public getState(): GameState {
    return this.currentState;
  }

  /**
   * Get current score
   */
  public getScore(): number {
    return Math.floor(this.score);
  }

  /**
   * Get current game speed
   */
  public getSpeed(): number {
    return this.gameSpeed;
  }

  /**
   * Cleanup resources when game is destroyed
   */
  public dispose(): void {
    console.log("🧹 Disposing game resources...");
    
    if (this.scene) {
      this.scene.dispose();
    }
    
    if (this.engine) {
      this.engine.dispose();
    }
    
    console.log("✅ Game resources cleaned up");
  }
}