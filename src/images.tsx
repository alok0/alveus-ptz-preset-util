import fallback_pano from "./blank_pano.webp";
import type { CamType } from "./cams";
import chicken_pano from "./chicken_pano.webp";
import chickenin_pano from "./chickenin_pano.webp";
import crowin_pano from "./crowin_pano.webp";
import crowout_pano from "./crowout_pano.webp";
import emu_pano from "./emu_pano.webp";
import emucover_pano from "./emucover_pano.webp";
import fox_pano from "./fox_pano.webp";
import foxcovered_pano from "./foxcovered_pano.webp";
import garden_pano from "./garden_pano.avif";
import georgie_pano from "./georgie_pano.webp";
import macaw_pano from "./macaw_pano.webp";
import marm_pano from "./marm_pano.webp";
import marmin_pano from "./marmin_pano.webp";
import noodle_pano from "./noodle_pano.avif";
import parrot_pano from "./parrot_pano.webp";
import pasture_pano from "./pasture_pano.avif";
import pasturelower_pano from "./pasturelower_pano.webp";
import patchy_pano from "./patchy_pano.avif";
import pushin_pano from "./pushin_pano.webp";
import pushout_pano from "./pushout_pano.webp";
import roach_pano from "./roach_pano.avif";
import serval_pano from "./serval_pano.webp";
import servalcorner_pano from "./servalcorner_pano.webp";
import servalindoor_pano from "./servalindoor_pano.webp";
import toast_pano from "./toast_pano.webp";
import wolf_pano from "./wolf_pano.webp";
import wolfcorner_pano from "./wolfcorner_pano.webp";
import wolfindoor_pano from "./wolfindoor_pano.webp";
import wolfswitch_pano from "./wolfswitch_pano.webp";

const images: Record<CamType, string | null> = {
  chicken: chicken_pano,
  chickenindoor: chickenin_pano,
  crow: crowout_pano,
  crowindoor: crowin_pano,
  fox: fox_pano,
  foxcovered: foxcovered_pano,
  garden: garden_pano,
  georgie: georgie_pano,
  macaw: macaw_pano,
  marmoset: marm_pano,
  marmosetindoor: marmin_pano,
  parrot: parrot_pano,
  pasture: pasture_pano,
  pasturelower: pasturelower_pano,
  pushpop: pushout_pano,
  pushpopindoor: pushin_pano,
  servalindoor: servalindoor_pano,
  servalcorner: servalcorner_pano,
  serval: serval_pano,
  toast: toast_pano,
  wolf: wolf_pano,
  wolfcorner: wolfcorner_pano,
  wolfindoor: wolfindoor_pano,
  wolfswitch: wolfswitch_pano,
  emu: emu_pano,
  emucover: emucover_pano,
  roach: roach_pano,
  patchy: patchy_pano,
  noodle: noodle_pano,

  marty: null,
  bb: null,
  event: null,
};

export const getImage = (name: CamType) => {
  return images[name] || fallback_pano;
};
