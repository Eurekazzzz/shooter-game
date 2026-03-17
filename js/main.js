import { Game } from './game.js';

const canvas = document.getElementById('game-canvas');
const game = new Game(canvas);

// Initial render (show the world behind start screen)
game._resize();
game.renderer.render(game.scene, game.camera);
