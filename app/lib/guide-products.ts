// The editors choose exact models. Never let a request or search result pick a substitute.
export const guideProducts = {
  cordless: {
    tag: "thecordless-20",
    models: { drill: "B00ET5VMTU", combo: "B00IJ0ALYS" },
  },
  vacuums: {
    tag: "thelonghair-20",
    models: { vertex: "B089TQGC8T", intuition: "B09FJF627G", zing: "B075PL2GDD" },
  },
} as const;

export type Guide = keyof typeof guideProducts;
export type Selection = (typeof guideProducts)[Guide];
export type Offer = { image: string; href: string };
export type Offers = Record<string, Offer>;
