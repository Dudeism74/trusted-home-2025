// The editors choose exact models. Never let a request or search result pick a substitute.
export const guideProducts = {
  earbuds: {
    tag: "thesleepguide0b-20",
    models: { sleepA30Special: "B0FYFRW3BX" },
  },
  checklist: {
    tag: "themonthly-20",
    models: { humidity: "B01H1R0K68", temperature: "B000095RC8", alarm: "B000JOK11K", dryer: "B06XTP3XD2" },
  },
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
