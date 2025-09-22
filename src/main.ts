/**
 * Main game entry point
 * Handles game initialization and global setup
 */

import { Game } from "./game";

// Global game instance for restart functionality
declare global {
  interface Window {
    gameInstance?: Game;
  }
}

/**
 * Initialize the game when DOM is loaded
 */
async function initializeGame(): Promise<void> {
  try {
    // Get the canvas element
    const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    
    if (!canvas) {
      throw new Error("Canvas element not found!");
    }

    // Hide loading screen
    const loadingScreen = document.getElementById("loadingScreen");
    if (loadingScreen) {
      loadingScreen.style.display = "none";
    }

    // Create and start the game
    console.log("🎮 Initializing 3D Runner Game...");
    window.gameInstance = new Game(canvas);
    
    // Setup restart button
    const restartButton = document.getElementById("restartButton");
    if (restartButton) {
      restartButton.addEventListener("click", () => {
        if (window.gameInstance) {
          window.gameInstance.restart();
        }
      });
    }
    
    console.log("✅ Game initialized successfully!");

  } catch (error) {
    console.error("❌ Failed to initialize game:", error);
    
    // Show error message to user
    const loadingScreen = document.getElementById("loadingScreen");
    if (loadingScreen) {
      loadingScreen.innerHTML = `
        <div style="color: #ff6b6b;">
          ❌ Failed to load game<br>
          <small>${error instanceof Error ? error.message : 'Unknown error'}</small>
        </div>
      `;
    }
  }
}

/**
 * Wait for DOM to be ready, then initialize
 */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeGame);
} else {
  // DOM is already ready
  initializeGame();
}

/**
 * Handle window resize events
 */
window.addEventListener('resize', () => {
  if (window.gameInstance) {
    window.gameInstance.handleResize();
  }
});

/**
 * Handle page visibility changes (pause/resume game)
 */
document.addEventListener('visibilitychange', () => {
  if (window.gameInstance) {
    if (document.hidden) {
      window.gameInstance.pause();
    } else {
      window.gameInstance.resume();
    }
  }
});