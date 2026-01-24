export const scaleToLevel: Record<string, 1|2|3|4|5> = {
  low: 1,
  "very low": 1,
  moderate: 3,
  medium: 3,
  high: 5,
  "very high": 5,
};

export const coatToCanonical: Record<string, "hairless"|"short"|"medium"|"long"|"double"> = {
  hairless: "hairless",
  short: "short",
  smooth: "short",
  medium: "medium",
  long: "long",
  double: "double",
};

export const sizeToCanonical: Record<string, "toy"|"small"|"medium"|"large"|"giant"> = {
  toy: "toy",
  small: "small",
  medium: "medium",
  large: "large",
  giant: "giant",
};


