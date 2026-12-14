import '@fontsource-variable/source-serif-4/opsz.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import './styles/tokens.css';
import './styles/game.css';
import { initGame } from './game/game';

const game = initGame();
// The replay tests read the right-tool verdict from here.
(window as unknown as { sethdotvim: typeof game }).sethdotvim = game;
