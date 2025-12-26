import { ITheme } from "xterm";

export const TERMINAL_THEME: ITheme = {
  background: "#0f0f0f",
  foreground: "#e0e0e0",
  cursor: "#528bff",
  selectionBackground: "#528bff40",
  black: "#000000",
  red: "#e06c75",
  green: "#98c379",
  yellow: "#d19a66",
  blue: "#61afef",
  magenta: "#c678dd",
  cyan: "#56b6c2",
  white: "#abb2bf",
  brightBlack: "#5c6370",
  brightRed: "#e06c75",
  brightGreen: "#98c379",
  brightYellow: "#d19a66",
  brightBlue: "#61afef",
  brightMagenta: "#c678dd",
  brightCyan: "#56b6c2",
  brightWhite: "#ffffff",
};

export const TERMINAL_OPTIONS = {
  cursorBlink: true,
  fontSize: 13,
  lineHeight: 1.4,
  fontFamily: 'Menlo, Monaco, "Courier New", monospace',
  allowProposedApi: true,
} as const;

export const AUTO_RESTART_DELAY_MS = 5000;
