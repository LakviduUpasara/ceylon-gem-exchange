export const themeConfig = {
  brandColors: {
    sapphire: "#0B43A8",
    midnight: "#071B38",
    royalBlue: "#2878DB",
    gold: "#D4AF37",
    emerald: "#087A60",
    pearl: "#F7F9FC",
    ocean: "#172D4D",
    crystal: "#B8D5F5",
  },
  semanticColors: {
    success: "#16C784",
    danger: "#EA3943",
    warning: "#F59E0B",
  },
  defaultTheme: "light" as const,
  portalThemes: {
    public: "light",
    auth: "light",
    buyer: "light",
    seller: "light",
    admin: "dark",
  },
} as const;
