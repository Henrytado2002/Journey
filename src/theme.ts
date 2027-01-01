import { ThemeName } from "./providers";

export const palettes = {
  dark: {
    background: "#333333",
    surface: "#2A2A2A",
    surfaceRaised: "#3D3D3D",
    primary: "#00d468",
    text: "#FFFFFF",
    muted: "#C2C2C2",
    border: "#C2C2C2",
    danger: "#FF6B6B",
  },
  light: {
    background: "#fbebd9",
    surface: "#FFF7EF",
    surfaceRaised: "#F8DFC8",
    primary: "#ff751f",
    text: "#3A2417",
    muted: "#8B6855",
    border: "#d9b39b",
    danger: "#C73E1D",
  },
} as const;

export function usePalette(theme: ThemeName) {
  return palettes[theme];
}
