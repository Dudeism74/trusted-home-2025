// The editors choose exact models. Never let a request or search result pick a substitute.
// Amazon accepts one partner tag per batch. Keep calendar attribution per product,
// including when a reader returns from an event or clicks a product photo.
export const calendarProducts = {
  humidity: { tag: "thecalmeter-20", allowLinkWithoutPhoto: true, models: { product: "B01H1R0K68" } },
  alarm: { tag: "thecalleak-20", allowLinkWithoutPhoto: true, models: { product: "B000JOK11K" } },
  dryer: { tag: "thecaldryer-20", allowLinkWithoutPhoto: true, models: { product: "B06XTP3XD2" } },
  temperature: { tag: "thecalfridge-20", allowLinkWithoutPhoto: true, models: { product: "B000095RC8" } },
  film: { tag: "thecalfilm-20", allowLinkWithoutPhoto: true, models: { product: "B00002NCJI" } },
} as const;

export const guideProducts = {
  windows: {
    tag: "thewindowdraft-20",
    models: { film: "B00002NCJI" },
  },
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
  home: {
    tag: "thefrontpage06-20",
    models: { pm20: "B0F32TGRMR" },
  },
  bathroom: {
    tag: "thebathmold-20",
    models: { meter: "B01H1R0K68" },
  },
  fridge: {
    tag: "thefridgefix-20",
    models: { thermometer: "B005KDEFNK" },
  },
  dryer: {
    tag: "thedryerfix-20",
    models: { brush: "B0014CN8Y8" },
  },
  oven: {
    tag: "theovenfix-20",
    models: { igniter: "B0DYNRLK4G", connectors: "B0GCG7LXDY" },
  },
  floors: {
    tag: "thefloorguide-20",
    models: {
      bona: "B00DVHIF06",
      mexerris: "B07V4R1YS9",
      spinwave: "B08J4739TQ",
      swiffer: "B0C1DWC251",
      cleaner: "B0056IV0AA",
    },
  },
  cameras: {
    tag: "thecameras00-20",
    models: { aosu: "B0CLJCZLJN", tapo: "B0C48DZJ6Y", reolink: "B07K74GWX5" },
  },
  workbench: {
    tag: "thebenchtools-20",
    models: {
      tape: "B00FFA7TGS",
      square: "B00002255O",
      drill: "B00ET5VMTU",
      tableSaw: "B0842QDW95",
      miterSaw: "B0FBPB1MJ8",
      planer: "B09486BBLJ",
      vacuum: "B07BY8BZ3K",
      separator: "B0CYN6KGVQ",
      router: "B00005RHPD",
    },
  },
  solo: {
    tag: "thesolostove-20",
    models: { product: "B0FNPPGKHW" },
  },
  mower: {
    tag: "themowera3-20",
    models: { product: "B0GR8TQHV9" },
  },
  kroozie: {
    tag: "thekroozie-20",
    models: { product: "B078XLZ982" },
  },
  pm20: {
    tag: "thepm20-20",
    models: { product: "B0F32TGRMR" },
  },
  wandvac: {
    tag: "thewandvac-20",
    models: { product: "B07FX5K4D6" },
  },
  labigo: {
    tag: "thelabigo-20",
    models: { product: "B0FNRPHPLD" },
  },
  cosori: {
    tag: "thetwinfry-20",
    models: { product: "B0GLX9TGJV" },
  },
} as const;

export type Guide = keyof typeof guideProducts | "calendar";
export type Selection = (typeof guideProducts)[keyof typeof guideProducts]
  | (typeof calendarProducts)[keyof typeof calendarProducts];
export type Offer = { image?: string; href: string };
export type Offers = Record<string, Offer>;
