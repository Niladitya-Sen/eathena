export const getRatingColour = (val: "A" | "B" | "C" | "D" | "E") => {
  switch (val) {
    case "A":
      return "#15803d";
    case "B":
      return "#84cc16";
    case "C":
      return "#eab308";
    case "D":
      return "#dc2626";
    case "E":
      return "#dc2626";
  }
};
