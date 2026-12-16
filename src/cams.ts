export const cams = [
  "pasture",
  "pasturelower",
  "garden",
  "wolfcorner",
  "wolf",
  "wolfswitch",
  "wolfindoor",
  "fox",
  "foxcovered",
  "crow",
  "crowindoor",
  "marmoset",
  "marmosetindoor",
  "chicken",
  "chickenindoor",
  "pushpop",
  "pushpopindoor",
  "georgie",
  "toast",
  "noodle",
  "patchy",
  "marty",
  "bb",
  "roach",
  "emu",
  "emucover",
  "parrot",
  "macaw",
  "servalindoor",
  "servalcorner",
  "serval",
  "event",
] as const;
export type CamType = (typeof cams)[number];

const HiddenCams = new Set(["marty", "bb", "event"]);

export const isCamHidden = (v: string) => HiddenCams.has(v);
