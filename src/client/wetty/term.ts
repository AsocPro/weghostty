import { Ghostty, Terminal, FitAddon } from 'ghostty-web';
import _ from 'lodash';

import { terminal as termElement } from './disconnect/elements';
import { configureTerm } from './term/confiruragtion';
import { loadOptions } from './term/load';
import type { Options } from './term/options';
import type { Socket } from 'socket.io-client';

export class Term {
  terminal: Terminal;
  socket: Socket;
  fitAddon: FitAddon;
  loadOptions: () => Options;

  private constructor(terminal: Terminal, socket: Socket) {
    this.terminal = terminal;
    this.socket = socket;
    this.fitAddon = new FitAddon();
    this.terminal.loadAddon(this.fitAddon);
    this.loadOptions = loadOptions;
  }

  static async create(socket: Socket): Promise<Term> {
    const basePath = window.location.pathname.replace(/\/+$/, '');
    const ghostty = await Ghostty.load(basePath + '/client/ghostty-vt.wasm');
    const terminal = new Terminal({ ghostty });
    return new Term(terminal, socket);
  }

  resizeTerm(): void {
    if (this.shouldFitTerm) this.fitAddon.fit();
    this.socket.emit('resize', { cols: this.terminal.cols, rows: this.terminal.rows });
  }

  get shouldFitTerm(): boolean {
    return this.loadOptions().wettyFitTerminal ?? true;
  }

  // Delegate Terminal methods used throughout the codebase
  open(element: HTMLElement) { this.terminal.open(element); }
  write(data: string, cb?: () => void) { this.terminal.write(data, cb); }
  writeln(data: string) { this.terminal.writeln(data); }
  focus() { this.terminal.focus(); }
  reset() { this.terminal.reset(); }
  dispose() { this.terminal.dispose(); }
  input(data: string, wasUserInput: boolean) { this.terminal.input(data, wasUserInput); }
  get cols() { return this.terminal.cols; }
  get rows() { return this.terminal.rows; }
  get element() { return this.terminal.element; }
  get options(): Record<string, unknown> { return this.terminal.options as unknown as Record<string, unknown>; }
  set options(v: Record<string, unknown>) { Object.assign(this.terminal.options, v); }
  onData(cb: (data: string) => void) { return this.terminal.onData(cb); }
  onResize(cb: (size: { cols: number; rows: number }) => void) { return this.terminal.onResize(cb); }
  onTitleChange(cb: (title: string) => void) { return this.terminal.onTitleChange(cb); }
  hasSelection() { return this.terminal.hasSelection(); }
  getSelection() { return this.terminal.getSelection(); }
  select(col: number, row: number, length: number) { this.terminal.select(col, row, length); }
  clearSelection() { this.terminal.clearSelection(); }
  resize(cols: number, rows: number) { this.terminal.resize(cols, rows); }
  // ghostty-web renders automatically via requestAnimationFrame; refresh is a no-op
  refresh(_start: number, _end: number) { /* no-op */ }
  attachCustomKeyEventHandler(handler: (event: KeyboardEvent) => boolean) {
    this.terminal.attachCustomKeyEventHandler(handler);
  }
  loadAddon(addon: any) { this.terminal.loadAddon(addon); }
}

const ctrlButton = document.getElementById('onscreen-ctrl');
let ctrlFlag = false; // This indicates whether the CTRL key is pressed or not

/**
 * Toggles the state of the `ctrlFlag` variable and updates the visual state
 * of the `ctrlButton` element accordingly. If `ctrlFlag` is set to `true`,
 * the `active` class is added to the `ctrlButton`; otherwise, it is removed.
 * After toggling, the terminal (`wetty_term`) is focused if it exists.
 */
const toggleCTRL = (): void => {
  ctrlFlag = !ctrlFlag;
  if (ctrlButton) {
    if (ctrlFlag) {
      ctrlButton.classList.add('active');
    } else {
      ctrlButton.classList.remove('active');
    }
  }
  window.wetty_term?.focus();
}

/**
 * Simulates a backspace key press by sending the backspace character
 * (ASCII code 127) to the terminal. This function is intended to be used
 * in conjunction with the `simulateCTRLAndKey` function to handle
 * keyboard shortcuts.
 *
 */
const simulateBackspace = (): void => {
  window.wetty_term?.input('\x7F', true);
}

/**
 * Simulates a CTRL + key press by sending the corresponding character
 * (converted from the key's ASCII code) to the terminal. This function
 * is intended to be used in conjunction with the `toggleCTRL` function
 * to handle keyboard shortcuts.
 *
 * @param key - The key that was pressed, which will be converted to
 *              its corresponding character code.
 */
const simulateCTRLAndKey = (key: string): void => {
  window.wetty_term?.input(`${String.fromCharCode(key.toUpperCase().charCodeAt(0) - 64)}`, false);
}

/**
 * Handles the keydown event for the CTRL key. When the CTRL key is pressed,
 * it sets the `ctrlFlag` variable to true and updates the visual state of
 * the `ctrlButton` element. If the CTRL key is released, it sets `ctrlFlag`
 * to false and updates the visual state of the `ctrlButton` element.
 *
 * @param e - The keyboard event object.
 */
document.addEventListener('keyup', (e) => {
  if (ctrlFlag) {
    // if key is a character
    if (e.key.length === 1 && e.key.match(/^[a-zA-Z0-9]$/)) {
      simulateCTRLAndKey(e.key);
      // delayed backspace is needed to remove the character added to the terminal
      // when CTRL + key is pressed.
      // this is a workaround because e.preventDefault() cannot be used.
      _.debounce(() => {
        simulateBackspace();
      }, 100)();
    }
    toggleCTRL();
  }
});

/**
 * Simulates pressing the ESC key by sending the ESC character (ASCII code 27)
 * to the terminal. If the CTRL key is active, it toggles the CTRL state off.
 * After sending the ESC character, the terminal is focused.
 */
const pressESC = (): void => {
  if (ctrlFlag) {
    toggleCTRL();
  }
  window.wetty_term?.input('\x1B', false);
  window.wetty_term?.focus();
}

/**
 * Simulates pressing the UP arrow key by sending the UP character (ASCII code 65)
 * to the terminal. If the CTRL key is active, it toggles the CTRL state off.
 * After sending the UP character, the terminal is focused.
 */
const pressUP = (): void => {
  if (ctrlFlag) {
    toggleCTRL();
  }
  window.wetty_term?.input('\x1B[A', false);
  window.wetty_term?.focus();
}

/**
 * Simulates pressing the DOWN arrow key by sending the DOWN character (ASCII code 66)
 * to the terminal. If the CTRL key is active, it toggles the CTRL state off.
 * After sending the DOWN character, the terminal is focused.
 */
const pressDOWN = (): void => {
  if (ctrlFlag) {
    toggleCTRL();
  }
  window.wetty_term?.input('\x1B[B', false);
  window.wetty_term?.focus();
}

/**
 * Simulates pressing the TAB key by sending the TAB character (ASCII code 9)
 * to the terminal. If the CTRL key is active, it toggles the CTRL state off.
 * After sending the TAB character, the terminal is focused.
 */
const pressTAB = (): void => {
  if (ctrlFlag) {
    toggleCTRL();
  }
  window.wetty_term?.input('\x09', false);
  window.wetty_term?.focus();
}

/**
 * Simulates pressing the LEFT arrow key by sending the LEFT character (ASCII code 68)
 * to the terminal. If the CTRL key is active, it toggles the CTRL state off.
 * After sending the LEFT character, the terminal is focused.
 */
const pressLEFT = (): void => {
  if (ctrlFlag) {
    toggleCTRL();
  }
  window.wetty_term?.input('\x1B[D', false);
  window.wetty_term?.focus();
}

/**
 * Simulates pressing the RIGHT arrow key by sending the RIGHT character (ASCII code 67)
 * to the terminal. If the CTRL key is active, it toggles the CTRL state off.
 * After sending the RIGHT character, the terminal is focused.
 */
const pressRIGHT = (): void => {
  if (ctrlFlag) {
    toggleCTRL();
  }
  window.wetty_term?.input('\x1B[C', false);
  window.wetty_term?.focus();
}

/**
 * Toggles the visibility of the onscreen buttons by adding or removing
 * the 'active' class to the element with the ID 'onscreen-buttons'.
 */
const toggleFunctions = (): void => {
  const element = document.querySelector('div#functions > div.onscreen-buttons')
  if (element?.classList.contains('active')) {
    element?.classList.remove('active');
  } else {
    element?.classList.add('active');
  }
}

declare global {
  interface Window {
    wetty_term?: Term;
    wetty_close_config?: () => void;
    wetty_save_config?: (newConfig: Options) => void;
    clipboardData: DataTransfer;
    loadOptions: (conf: Options) => void;
    toggleFunctions?: () => void;
    toggleCTRL? : () => void;
    pressESC?: () => void;
    pressUP?: () => void;
    pressDOWN?: () => void;
    pressTAB?: () => void;
    pressLEFT?: () => void;
    pressRIGHT?: () => void;
  }
}

export async function terminal(socket: Socket): Promise<Term | undefined> {
  const term = await Term.create(socket);
  if (_.isNull(termElement)) return undefined;
  termElement.innerHTML = '';
  term.open(termElement);
  configureTerm(term);
  window.onresize = function onResize() {
    term.resizeTerm();
  };
  window.wetty_term = term;
  window.toggleFunctions = toggleFunctions;
  window.toggleCTRL = toggleCTRL;
  window.pressESC = pressESC;
  window.pressUP = pressUP;
  window.pressDOWN = pressDOWN;
  window.pressTAB = pressTAB;
  window.pressLEFT = pressLEFT;
  window.pressRIGHT = pressRIGHT;
  return term;
}
