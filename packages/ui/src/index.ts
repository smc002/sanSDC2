export const tokens = {
  colors: {
    ink: "#171411",
    parchment: "#efe2c2",
    lacquer: "#7a2418",
    gold: "#c99b47",
    pine: "#274635",
    mist: "#d7c9ab"
  },
  radius: {
    sm: "10px",
    md: "18px",
    lg: "24px"
  },
  shadow: "0 18px 40px rgba(0, 0, 0, 0.25)"
};

export function formatValue(value: number): string {
  return new Intl.NumberFormat("zh-CN").format(value);
}
