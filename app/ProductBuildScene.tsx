"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

export interface ProductBuildItem {
  code: string;
  category: "tiramisu" | "cheesecake";
  name: string;
  image: string;
  accentBorder: string;
  activeBg: string;
}

type FlavourKey = "classic" | "chocolate" | "oreo" | "strawberry" | "blueberry" | "biscoff";
type ToolType = "sifter" | "pitcher" | "scoop" | "spreadSpoon" | "paletteKnife" | "pipingBag";

interface ProductTheme {
  halo1: string;
  halo2: string;
  shadow1: string;
  shadow2: string;
  spongeTop?: string;
  spongeL1?: string;
  spongeL2?: string;
  spongeL3?: string;
  spongeR1?: string;
  spongeR2?: string;
  spongeR3?: string;
  spongeLine?: string;
  crustTop?: string;
  crustL1?: string;
  crustL2?: string;
  crustL3?: string;
  crustR1?: string;
  crustR2?: string;
  crustR3?: string;
  soak: string;
  soakHi: string;
  soakTop: string;
  creamTop: string;
  creamL1: string;
  creamL2: string;
  creamL3: string;
  creamR1: string;
  creamR2: string;
  creamR3: string;
  speckles?: boolean;
  speckleColor?: string;
  vanillaSpecks?: boolean;
  swirlColor?: string;
  topMode: "powder" | "ganache" | "crumble" | "compote" | "spread" | "vanillaSwirl";
  top1: string;
  top2: string;
  top3: string;
  topHi: string;
  seeds?: boolean;
  blueberryChunks?: boolean;
  crumb: string;
  crumb2: string;
  particle1: string;
  particle2: string;
  sideProp: "beans" | "chocoBits" | "oreoBits" | "berriesRed" | "berriesBlue" | "biscoffBits" | "vanillaBits";
  garnish: "classic" | "chocolate" | "oreo" | "strawberry" | "blueberry" | "biscoff" | "vanillaSwirl";
}

interface BuildConfig {
  flavour: FlavourKey;
  toolType: ToolType;
  badge: string;
  callouts: {
    top: [string, string];
    mid: [string, string];
    bot: [string, string];
  };
  theme: ProductTheme;
}

interface DripSpec {
  cx: number;
  rimY: number;
  halfW: number;
  maxLen: number;
  neck: number;
  bulb: number;
  delay: number;
}

interface DripProfile {
  saddleDip: number;
  oozeStart: number;
  oozeSpan: number;
  wobbleAmp: number;
  drips: DripSpec[];
}

const SVG_NS = "http://www.w3.org/2000/svg";
const BASE_DURATION = 5.8;

const DRIP_PROFILES: Record<string, DripProfile> = {
  chocolate: {
    saddleDip: 1.5,
    oozeStart: 3.78,
    oozeSpan: 1.18,
    wobbleAmp: 4.0,
    drips: [
      { cx: 148, rimY: 206, halfW: 9, maxLen: 44, neck: 0.44, bulb: 0.82, delay: 0.04 },
      { cx: 180, rimY: 218, halfW: 11, maxLen: 94, neck: 0.4, bulb: 0.8, delay: 0.0 },
      { cx: 216, rimY: 233, halfW: 8.5, maxLen: 28, neck: 0.5, bulb: 0.84, delay: 0.16 },
      { cx: 250, rimY: 247, halfW: 10.5, maxLen: 72, neck: 0.42, bulb: 0.82, delay: 0.08 },
      { cx: 292, rimY: 256, halfW: 11, maxLen: 56, neck: 0.45, bulb: 0.84, delay: 0.14 },
      { cx: 334, rimY: 243, halfW: 11.5, maxLen: 88, neck: 0.4, bulb: 0.8, delay: 0.02 },
      { cx: 382, rimY: 226, halfW: 9, maxLen: 34, neck: 0.48, bulb: 0.82, delay: 0.2 },
      { cx: 422, rimY: 212, halfW: 10.5, maxLen: 66, neck: 0.43, bulb: 0.82, delay: 0.1 },
      { cx: 454, rimY: 201, halfW: 8.5, maxLen: 24, neck: 0.54, bulb: 0.84, delay: 0.24 },
    ],
  },
  strawberry: {
    saddleDip: 3.0,
    oozeStart: 3.88,
    oozeSpan: 1.28,
    wobbleAmp: 2.6,
    drips: [
      { cx: 162, rimY: 211, halfW: 14, maxLen: 56, neck: 0.62, bulb: 0.94, delay: 0.04 },
      { cx: 208, rimY: 230, halfW: 16.5, maxLen: 34, neck: 0.72, bulb: 0.96, delay: 0.12 },
      { cx: 256, rimY: 249, halfW: 14.5, maxLen: 66, neck: 0.6, bulb: 0.92, delay: 0.0 },
      { cx: 312, rimY: 250, halfW: 15, maxLen: 28, neck: 0.74, bulb: 0.95, delay: 0.18 },
      { cx: 368, rimY: 231, halfW: 17, maxLen: 60, neck: 0.62, bulb: 0.94, delay: 0.06 },
      { cx: 428, rimY: 210, halfW: 13.5, maxLen: 32, neck: 0.68, bulb: 0.94, delay: 0.16 },
    ],
  },
  blueberry: {
    saddleDip: 2.8,
    oozeStart: 3.92,
    oozeSpan: 1.26,
    wobbleAmp: 2.8,
    drips: [
      { cx: 154, rimY: 208, halfW: 12.5, maxLen: 64, neck: 0.56, bulb: 0.92, delay: 0.0 },
      { cx: 192, rimY: 223, halfW: 13.5, maxLen: 46, neck: 0.6, bulb: 0.9, delay: 0.09 },
      { cx: 234, rimY: 240, halfW: 11.5, maxLen: 22, neck: 0.72, bulb: 0.9, delay: 0.18 },
      { cx: 284, rimY: 258, halfW: 15, maxLen: 34, neck: 0.7, bulb: 0.94, delay: 0.22 },
      { cx: 344, rimY: 239, halfW: 14, maxLen: 72, neck: 0.54, bulb: 0.92, delay: 0.04 },
      { cx: 390, rimY: 223, halfW: 14.5, maxLen: 50, neck: 0.58, bulb: 0.92, delay: 0.12 },
      { cx: 438, rimY: 206, halfW: 11.5, maxLen: 26, neck: 0.68, bulb: 0.9, delay: 0.2 },
    ],
  },
  biscoff: {
    saddleDip: 4.5,
    oozeStart: 3.98,
    oozeSpan: 1.38,
    wobbleAmp: 1.4,
    drips: [
      { cx: 168, rimY: 214, halfW: 21, maxLen: 32, neck: 0.84, bulb: 0.94, delay: 0.02 },
      { cx: 226, rimY: 237, halfW: 23, maxLen: 44, neck: 0.8, bulb: 0.94, delay: 0.08 },
      { cx: 292, rimY: 256, halfW: 24, maxLen: 36, neck: 0.84, bulb: 0.95, delay: 0.14 },
      { cx: 362, rimY: 233, halfW: 23, maxLen: 48, neck: 0.78, bulb: 0.94, delay: 0.04 },
      { cx: 428, rimY: 210, halfW: 19, maxLen: 26, neck: 0.86, bulb: 0.94, delay: 0.16 },
    ],
  },
};

function getDripProfile(flavour: FlavourKey): DripProfile {
  return DRIP_PROFILES[flavour] ?? DRIP_PROFILES.chocolate;
}

function buildSeamlessGlazePath(profile: DripProfile, lens: number[]): string {
  const drips = profile.drips;
  let d =
    "M 126,196 C 178,174 234,158 290,151 C 302,148 314,149 326,152 C 376,162 426,175 468,187 C 474,189 475,194 472,199";

  for (let i = drips.length - 1; i >= 0; i--) {
    const dr = drips[i];
    const rawLen = Math.max(4, lens[i]);
    const rX = dr.cx + dr.halfW;
    const lX = dr.cx - dr.halfW;
    const neckRatio = rawLen < 16 ? 0.88 : dr.neck;
    const bulbRatio = rawLen < 16 ? 0.94 : dr.bulb;
    const neckW = dr.halfW * neckRatio;
    const bulbW = dr.halfW * bulbRatio;
    const tipY = dr.rimY + rawLen;

    if (i === drips.length - 1) {
      d += ` Q 463,200 ${rX.toFixed(1)},${dr.rimY.toFixed(1)}`;
    } else {
      const prev = drips[i + 1];
      const prevLX = prev.cx - prev.halfW;
      const midX = (prevLX + rX) / 2;
      const midY = (prev.rimY + dr.rimY) / 2 + profile.saddleDip;
      d += ` Q ${midX.toFixed(1)},${midY.toFixed(1)} ${rX.toFixed(1)},${dr.rimY.toFixed(1)}`;
    }

    d += ` C ${(dr.cx + dr.halfW * 0.72).toFixed(1)},${(dr.rimY + rawLen * 0.14).toFixed(1)} ${(dr.cx + neckW).toFixed(1)},${(dr.rimY + rawLen * 0.34).toFixed(1)} ${(dr.cx + neckW).toFixed(1)},${(dr.rimY + rawLen * 0.52).toFixed(1)}`;
    d += ` C ${(dr.cx + neckW).toFixed(1)},${(dr.rimY + rawLen * 0.68).toFixed(1)} ${(dr.cx + bulbW).toFixed(1)},${(dr.rimY + rawLen * 0.76).toFixed(1)} ${(dr.cx + bulbW).toFixed(1)},${(dr.rimY + rawLen * 0.88).toFixed(1)}`;
    d += ` C ${(dr.cx + bulbW).toFixed(1)},${(tipY + 3).toFixed(1)} ${(dr.cx - bulbW).toFixed(1)},${(tipY + 3).toFixed(1)} ${(dr.cx - bulbW).toFixed(1)},${(dr.rimY + rawLen * 0.88).toFixed(1)}`;
    d += ` C ${(dr.cx - bulbW).toFixed(1)},${(dr.rimY + rawLen * 0.76).toFixed(1)} ${(dr.cx - neckW).toFixed(1)},${(dr.rimY + rawLen * 0.68).toFixed(1)} ${(dr.cx - neckW).toFixed(1)},${(dr.rimY + rawLen * 0.52).toFixed(1)}`;
    d += ` C ${(dr.cx - neckW).toFixed(1)},${(dr.rimY + rawLen * 0.34).toFixed(1)} ${(dr.cx - dr.halfW * 0.72).toFixed(1)},${(dr.rimY + rawLen * 0.14).toFixed(1)} ${lX.toFixed(1)},${dr.rimY.toFixed(1)}`;
  }

  d += " Q 134,204 126,196 Z";
  return d;
}

const CONFIG_BY_CODE: Record<string, BuildConfig> = {
  "01": {
    flavour: "classic",
    toolType: "sifter",
    badge: "Tiramisu • Dip & Pipe",
    callouts: {
      top: ["Dark cocoa", "Bittersweet cocoa cloud"],
      mid: ["Mascarpone cream", "Whipped fresh daily"],
      bot: ["Espresso sponge", "Dipped ladyfingers"],
    },
    theme: {
      halo1: "#e6be8a", halo2: "#dfaf74", shadow1: "#c77839", shadow2: "#3a2319",
      spongeTop: "#e7b272", spongeL1: "#e2a866", spongeL2: "#cc8643", spongeL3: "#8b4b23",
      spongeR1: "#d5914e", spongeR2: "#b56c33", spongeR3: "#763b1a", spongeLine: "#c88542",
      soak: "#4a2415", soakHi: "#7c4228", soakTop: "#5c2b16",
      creamTop: "#fffaf0", creamL1: "#fffcf5", creamL2: "#fdf4e3", creamL3: "#f3e1c3",
      creamR1: "#f7ead2", creamR2: "#eed8b7", creamR3: "#e2c59f",
      topMode: "powder", top1: "#a24822", top2: "#823415", top3: "#5d220c", topHi: "#b85a2c",
      crumb: "#5e240e", crumb2: "#7d3618", particle1: "#63250e", particle2: "#8c3b1a",
      sideProp: "beans", garnish: "classic",
    },
  },
  "02": {
    flavour: "classic",
    toolType: "pipingBag",
    badge: "Cheesecake • Mold & Unmold",
    callouts: {
      top: ["Cream swirl", "Piped vanilla ribbon"],
      mid: ["Cream cheese", "Velvety chilled body"],
      bot: ["Digestive crust", "Golden biscuit base"],
    },
    theme: {
      halo1: "#edd7b6", halo2: "#e1c295", shadow1: "#b8844a", shadow2: "#422b15",
      crustTop: "#dfa962", crustL1: "#d59a4f", crustL2: "#b87c35", crustL3: "#8a561e",
      crustR1: "#c58940", crustR2: "#a26a29", crustR3: "#734617",
      soak: "#b8844a", soakHi: "#e1c295", soakTop: "#c99652",
      creamTop: "#fffdf6", creamL1: "#ffffff", creamL2: "#fbf3e3", creamL3: "#eedfc4",
      creamR1: "#f5e8d0", creamR2: "#e9d6b6", creamR3: "#d9c19c",
      vanillaSpecks: true,
      topMode: "vanillaSwirl", top1: "#fff8ea", top2: "#f3e3c6", top3: "#dfc59e", topHi: "#ffffff",
      crumb: "#b07632", crumb2: "#cf9954", particle1: "#c99652", particle2: "#8f5c24",
      sideProp: "vanillaBits", garnish: "vanillaSwirl",
    },
  },
  "03": {
    flavour: "chocolate",
    toolType: "pitcher",
    badge: "Tiramisu • Dip & Pipe",
    callouts: {
      top: ["Dark ganache", "Glossy poured glaze"],
      mid: ["Cocoa mascarpone", "Whipped velvety layer"],
      bot: ["Cocoa sponge", "Espresso soaked base"],
    },
    theme: {
      halo1: "#cfa889", halo2: "#b98d6b", shadow1: "#6d3f28", shadow2: "#28150d",
      spongeTop: "#7d5139", spongeL1: "#6c432d", spongeL2: "#543220", spongeL3: "#3a2013",
      spongeR1: "#5e3824", spongeR2: "#472919", spongeR3: "#2e190e", spongeLine: "#3b2012",
      soak: "#2c140a", soakHi: "#562c1a", soakTop: "#36180c",
      creamTop: "#ead2be", creamL1: "#f0d9c6", creamL2: "#e1c3a8", creamL3: "#cda684",
      creamR1: "#dbba9d", creamR2: "#c8a180", creamR3: "#b28765",
      topMode: "ganache", top1: "#5a3220", top2: "#3c1e12", top3: "#241008", topHi: "#8b563b",
      crumb: "#3f1e10", crumb2: "#6b371e", particle1: "#3c1d0f", particle2: "#5f311c",
      sideProp: "chocoBits", garnish: "chocolate",
    },
  },
  "04": {
    flavour: "chocolate",
    toolType: "pitcher",
    badge: "Cheesecake • Mold & Unmold",
    callouts: {
      top: ["Dark ganache", "Glossy poured glaze"],
      mid: ["Choco cheesecake", "Silky cream cheese"],
      bot: ["Digestive crust", "Toasted biscuit base"],
    },
    theme: {
      halo1: "#d9b9a0", halo2: "#c29c7f", shadow1: "#754830", shadow2: "#2a160c",
      crustTop: "#c99252", crustL1: "#ba8141", crustL2: "#98632b", crustL3: "#6b4118",
      crustR1: "#a66f34", crustR2: "#825222", crustR3: "#593513",
      soak: "#391d10", soakHi: "#8f593c", soakTop: "#58301d",
      creamTop: "#c9a082", creamL1: "#bf9373", creamL2: "#a47657", creamL3: "#82583d",
      creamR1: "#a87a5b", creamR2: "#8d6145", creamR3: "#6d4831",
      topMode: "ganache", top1: "#58301d", top2: "#391d10", top3: "#200e06", topHi: "#8f593c",
      crumb: "#4a2514", crumb2: "#8c572b", particle1: "#3c1d0f", particle2: "#6b371d",
      sideProp: "chocoBits", garnish: "chocolate",
    },
  },
  "05": {
    flavour: "oreo",
    toolType: "scoop",
    badge: "Tiramisu • Dip & Pipe",
    callouts: {
      top: ["Crushed Oreo", "Chunky biscuit scatter"],
      mid: ["Cookies & cream", "Oreo-folded mascarpone"],
      bot: ["Cocoa sponge", "Espresso kissed base"],
    },
    theme: {
      halo1: "#cdc6bf", halo2: "#b9afa6", shadow1: "#6b615b", shadow2: "#221d1b",
      spongeTop: "#5c4e48", spongeL1: "#51443f", spongeL2: "#3e332f", spongeL3: "#29211e",
      spongeR1: "#473b36", spongeR2: "#342a26", spongeR3: "#211a17", spongeLine: "#29201d",
      soak: "#261c18", soakHi: "#4c3c35", soakTop: "#2f231e",
      creamTop: "#fdfbf7", creamL1: "#ffffff", creamL2: "#f5f1ea", creamL3: "#e5ddd1",
      creamR1: "#efe9df", creamR2: "#e1d8cb", creamR3: "#cec3b4",
      speckles: true, speckleColor: "#2e2725",
      topMode: "crumble", top1: "#4a423e", top2: "#332c29", top3: "#1d1816", topHi: "#6e6460",
      crumb: "#2b2523", crumb2: "#4d4440", particle1: "#25201e", particle2: "#4f4642",
      sideProp: "oreoBits", garnish: "oreo",
    },
  },
  "06": {
    flavour: "oreo",
    toolType: "scoop",
    badge: "Cheesecake • Mold & Unmold",
    callouts: {
      top: ["Crushed Oreo", "Chunky biscuit scatter"],
      mid: ["Oreo cream cheese", "Folded cookie specks"],
      bot: ["Digestive crust", "Crisp golden base"],
    },
    theme: {
      halo1: "#d5cfc9", halo2: "#beb6ae", shadow1: "#6d645e", shadow2: "#241f1d",
      crustTop: "#9e7c5a", crustL1: "#8f6d4d", crustL2: "#705338", crustL3: "#4d3825",
      crustR1: "#7d5e41", crustR2: "#5f452e", crustR3: "#3d2c1c",
      soak: "#2d2624", soakHi: "#544b46", soakTop: "#3d3532",
      creamTop: "#fdfbf7", creamL1: "#ffffff", creamL2: "#f3eee8", creamL3: "#e3dad0",
      creamR1: "#ede6dd", creamR2: "#ded4c8", creamR3: "#cac0b3",
      speckles: true, speckleColor: "#2d2624",
      topMode: "crumble", top1: "#4c4441", top2: "#322b28", top3: "#1b1614", topHi: "#746a66",
      crumb: "#2b2523", crumb2: "#544b46", particle1: "#25201e", particle2: "#5a504b",
      sideProp: "oreoBits", garnish: "oreo",
    },
  },
  "07": {
    flavour: "strawberry",
    toolType: "spreadSpoon",
    badge: "Tiramisu • Dip & Pipe",
    callouts: {
      top: ["Berry spread", "Hand-spread real compote"],
      mid: ["Mascarpone cream", "Whipped fresh daily"],
      bot: ["Vanilla sponge", "Natural berry soak"],
    },
    theme: {
      halo1: "#f0b7b6", halo2: "#e59999", shadow1: "#b85557", shadow2: "#4d1d1f",
      spongeTop: "#f1cfa4", spongeL1: "#ecc290", spongeL2: "#d9a56e", spongeL3: "#b27a44",
      spongeR1: "#dfb17c", spongeR2: "#c89259", spongeR3: "#9d6635", spongeLine: "#c48a52",
      soak: "#b9333c", soakHi: "#e86369", soakTop: "#c93f47",
      creamTop: "#fff8f6", creamL1: "#fffdfc", creamL2: "#fceee9", creamL3: "#f2d6d0",
      creamR1: "#f8e2dc", creamR2: "#efc9c2", creamR3: "#e3b0a8",
      swirlColor: "#d9575c",
      topMode: "compote", top1: "#e04f52", top2: "#b9282e", top3: "#85181e", topHi: "#f99696",
      seeds: true,
      crumb: "#b53339", crumb2: "#dc6464", particle1: "#b9282e", particle2: "#e65c5c",
      sideProp: "berriesRed", garnish: "strawberry",
    },
  },
  "08": {
    flavour: "strawberry",
    toolType: "spreadSpoon",
    badge: "Cheesecake • Mold & Unmold",
    callouts: {
      top: ["Berry spread", "Hand-spread compote"],
      mid: ["Cream cheese", "Swirled berry body"],
      bot: ["Digestive crust", "Toasted biscuit base"],
    },
    theme: {
      halo1: "#f5c7c7", halo2: "#eaa5a5", shadow1: "#ba5c5e", shadow2: "#4d1e20",
      crustTop: "#dfa962", crustL1: "#d59a4f", crustL2: "#b87c35", crustL3: "#8a561e",
      crustR1: "#c58940", crustR2: "#a26a29", crustR3: "#734617",
      soak: "#bf2a31", soakHi: "#e86464", soakTop: "#d94348",
      creamTop: "#fff9f8", creamL1: "#ffffff", creamL2: "#fdeef0", creamL3: "#f4d7dc",
      creamR1: "#f9e3e6", creamR2: "#f0cace", creamR3: "#e3b2b8",
      swirlColor: "#df6065",
      topMode: "compote", top1: "#e65257", top2: "#bf2a31", top3: "#8a181e", topHi: "#ff9b9b",
      seeds: true,
      crumb: "#b9333a", crumb2: "#d59850", particle1: "#bf2a31", particle2: "#e86464",
      sideProp: "berriesRed", garnish: "strawberry",
    },
  },
  "09": {
    flavour: "blueberry",
    toolType: "spreadSpoon",
    badge: "Tiramisu • Dip & Pipe",
    callouts: {
      top: ["Blueberry spread", "Smooth wild berry jam"],
      mid: ["Mascarpone cream", "Swirled silky layer"],
      bot: ["Espresso sponge", "Berry-kissed soak"],
    },
    theme: {
      halo1: "#c5b9df", halo2: "#ab9bcf", shadow1: "#68558f", shadow2: "#261c3d",
      spongeTop: "#dfbd9b", spongeL1: "#d6ae88", spongeL2: "#bd8e66", spongeL3: "#8f613f",
      spongeR1: "#c79a74", spongeR2: "#a87852", spongeR3: "#7c5132", spongeLine: "#a3744e",
      soak: "#46316b", soakHi: "#7d64ad", soakTop: "#543b7d",
      creamTop: "#fbf9ff", creamL1: "#ffffff", creamL2: "#f3eefb", creamL3: "#e2d7f0",
      creamR1: "#ebe3f6", creamR2: "#d8cbec", creamR3: "#c4b2df",
      swirlColor: "#6d55a0",
      topMode: "compote", top1: "#7059a6", top2: "#4a3678", top3: "#2a1d4a", topHi: "#a893da",
      blueberryChunks: true,
      crumb: "#4c3876", crumb2: "#7964a8", particle1: "#4a3678", particle2: "#7e67b5",
      sideProp: "berriesBlue", garnish: "blueberry",
    },
  },
  "10": {
    flavour: "blueberry",
    toolType: "spreadSpoon",
    badge: "Cheesecake • Mold & Unmold",
    callouts: {
      top: ["Blueberry spread", "Whole wild berries"],
      mid: ["Cream cheese", "Velvety swirled body"],
      bot: ["Digestive crust", "Golden biscuit base"],
    },
    theme: {
      halo1: "#d1c5e8", halo2: "#b6a6d6", shadow1: "#6f5b99", shadow2: "#281c42",
      crustTop: "#dfa962", crustL1: "#d59a4f", crustL2: "#b87c35", crustL3: "#8a561e",
      crustR1: "#c58940", crustR2: "#a26a29", crustR3: "#734617",
      soak: "#4d387d", soakHi: "#a992dc", soakTop: "#755daf",
      creamTop: "#fcfaff", creamL1: "#ffffff", creamL2: "#f3eefc", creamL3: "#e1d7f2",
      creamR1: "#ebe3f8", creamR2: "#d8cbec", creamR3: "#c3b2e0",
      swirlColor: "#7459aa",
      topMode: "compote", top1: "#755daf", top2: "#4d387d", top3: "#2a1b4f", topHi: "#a992dc",
      blueberryChunks: true,
      crumb: "#4f3a7d", crumb2: "#cfa05b", particle1: "#4d387d", particle2: "#8169ba",
      sideProp: "berriesBlue", garnish: "blueberry",
    },
  },
  "11": {
    flavour: "biscoff",
    toolType: "paletteKnife",
    badge: "Tiramisu • Dip & Pipe",
    callouts: {
      top: ["Biscoff spread", "Silky spiced butter"],
      mid: ["Spiced mascarpone", "Whipped cream layer"],
      bot: ["Espresso sponge", "Coffee-kissed soak"],
    },
    theme: {
      halo1: "#ebbf8f", halo2: "#dca46c", shadow1: "#b3672c", shadow2: "#45230b",
      spongeTop: "#dfaa6b", spongeL1: "#d59855", spongeL2: "#b77432", spongeL3: "#7c4519",
      spongeR1: "#c48441", spongeR2: "#9f6024", spongeR3: "#683712", spongeLine: "#a86628",
      soak: "#693818", soakHi: "#a35e2e", soakTop: "#753f1b",
      creamTop: "#fff6e9", creamL1: "#fff9ef", creamL2: "#f8e8cf", creamL3: "#ecd1ab",
      creamR1: "#f1dcbe", creamR2: "#e4c499", creamR3: "#d3aa78",
      swirlColor: "#c97a36",
      topMode: "spread", top1: "#df9348", top2: "#b86826", top3: "#824313", topHi: "#f6c688",
      crumb: "#9a4e18", crumb2: "#c87634", particle1: "#a6581e", particle2: "#d88a42",
      sideProp: "biscoffBits", garnish: "biscoff",
    },
  },
  "12": {
    flavour: "biscoff",
    toolType: "paletteKnife",
    badge: "Cheesecake • Mold & Unmold",
    callouts: {
      top: ["Biscoff spread", "Melted spiced butter"],
      mid: ["Cream cheese", "Smooth whipped body"],
      bot: ["Digestive crust", "Golden biscuit base"],
    },
    theme: {
      halo1: "#f0cb9e", halo2: "#e1b078", shadow1: "#ba6f32", shadow2: "#4a250a",
      crustTop: "#d99d56", crustL1: "#cb8c44", crustL2: "#ab6d2a", crustL3: "#7d4b18",
      crustR1: "#b77935", crustR2: "#945c22", crustR3: "#673d14",
      soak: "#bb6b27", soakHi: "#f6c483", soakTop: "#e3984d",
      creamTop: "#fff8ec", creamL1: "#fffaf2", creamL2: "#f8ead4", creamL3: "#edd4b2",
      creamR1: "#f2dec3", creamR2: "#e4c69e", creamR3: "#d4ad7d",
      swirlColor: "#c97b38",
      topMode: "spread", top1: "#e3984d", top2: "#bb6b27", top3: "#824212", topHi: "#f6c483",
      crumb: "#9c5119", crumb2: "#cf7d38", particle1: "#a6581e", particle2: "#df9047",
      sideProp: "biscoffBits", garnish: "biscoff",
    },
  },
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const seg = (time: number, start: number, end: number) => clamp01((time - start) / (end - start));

function applyDropTransform(el: Element | null, p: number, extraY = 0, startY = -120, startRot = -4) {
  if (!el) return;
  const op = clamp01(p * 3.2);
  const eased = easeOutCubic(p);
  const dropY = lerp(startY, 0, eased);
  const rot = lerp(startRot, 0, eased);
  let sx = 1;
  let sy = 1;
  if (p > 0.62 && p < 1) {
    const s = Math.sin(((p - 0.62) / 0.38) * Math.PI);
    sx = 1 + s * 0.045;
    sy = 1 - s * 0.055;
  }
  el.setAttribute("opacity", op.toFixed(3));
  el.setAttribute(
    "transform",
    `translate(296, ${(300 + dropY + extraY).toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) translate(-296, -300)`
  );
}

function sidePropMarkup(prop: ProductTheme["sideProp"]) {
  if (prop === "beans") {
    return `
      <g transform="translate(100, 326) rotate(-22)">
        <ellipse cx="0" cy="0" rx="10" ry="14" fill="#593524" stroke="#2e1b12" stroke-width="2.2" />
        <path d="M-2,-12 C2,-4 -2,4 1,12" fill="none" stroke="#2a160e" stroke-width="2" stroke-linecap="round" />
        <ellipse cx="-3.5" cy="-4" rx="2.5" ry="5" fill="#8b5d44" opacity="0.55" />
      </g>
      <g transform="translate(138, 353) rotate(72)">
        <ellipse cx="0" cy="0" rx="11.5" ry="16" fill="#633b28" stroke="#2e1b12" stroke-width="2.2" />
        <path d="M-1,-14 C3,-5 -2,5 1,14" fill="none" stroke="#2a160e" stroke-width="2.1" stroke-linecap="round" />
        <ellipse cx="-4" cy="-5" rx="3" ry="5.5" fill="#9a6a4e" opacity="0.55" />
      </g>`;
  }
  if (prop === "berriesRed") {
    return `
      <g transform="translate(104, 336) rotate(-18)">
        <path d="M0,-14 C10,-12 13,2 0,16 C-13,2 -10,-12 0,-14 Z" fill="#d92b33" stroke="#2e1b12" stroke-width="2.1" />
        <path d="M-8,-12 C-4,-8 0,-10 0,-14 C0,-10 4,-8 8,-12" fill="#5b9a3e" stroke="#2e1b12" stroke-width="1.6" stroke-linejoin="round" />
        <ellipse cx="-4" cy="-4" rx="2.2" ry="4.5" fill="#ff9f9f" opacity="0.45" transform="rotate(-14 -4 -4)" />
        <circle cx="3" cy="-2" r="1" fill="#fde0a6" /><circle cx="-2" cy="4" r="1" fill="#fde0a6" /><circle cx="3" cy="7" r="1" fill="#fde0a6" />
      </g>
      <circle cx="136" cy="360" r="3" fill="#b8242b" opacity="0.7" />`;
  }
  if (prop === "berriesBlue") {
    return `
      <g transform="translate(100, 332)">
        <circle cx="0" cy="0" r="12" fill="#4f3c80" stroke="#2e1b12" stroke-width="2.1" />
        <ellipse cx="-4" cy="-4" rx="3" ry="4.5" fill="#9c89d6" opacity="0.5" transform="rotate(-24 -4 -4)" />
        <path d="M-3,-11 L0,-8 L3,-11" stroke="#231842" stroke-width="1.5" fill="none" stroke-linecap="round" />
      </g>
      <g transform="translate(128, 355)">
        <circle cx="0" cy="0" r="10.5" fill="#5c4694" stroke="#2e1b12" stroke-width="2" />
        <ellipse cx="-3" cy="-3.5" rx="2.4" ry="3.8" fill="#a894e0" opacity="0.5" transform="rotate(-24 -3 -3.5)" />
        <path d="M-2.5,-9.5 L0,-7 L2.5,-9.5" stroke="#231842" stroke-width="1.4" fill="none" stroke-linecap="round" />
      </g>`;
  }
  if (prop === "oreoBits") {
    return `
      <g transform="translate(104, 338) rotate(-20)">
        <polygon points="-12,-6 8,-10 14,4 -6,10" fill="#2d2624" stroke="#181312" stroke-width="2" stroke-linejoin="round" />
        <path d="M-6,-2 L6,-4" stroke="#625854" stroke-width="1.4" stroke-dasharray="2 2" />
      </g>
      <circle cx="132" cy="356" r="4.5" fill="#2b2523" />
      <circle cx="122" cy="348" r="2.8" fill="#4f4642" />
      <circle cx="144" cy="364" r="2.5" fill="#26201f" />`;
  }
  if (prop === "biscoffBits") {
    return `
      <g transform="translate(106, 336) rotate(-24)">
        <rect x="-16" y="-9" width="32" height="18" rx="3.5" fill="#c97a36" stroke="#2e1b12" stroke-width="2" />
        <rect x="-12" y="-5" width="24" height="10" rx="1.6" stroke="#f8d8b0" stroke-width="1.2" fill="none" opacity="0.7" />
      </g>
      <circle cx="138" cy="356" r="3.4" fill="#a6581e" />
      <circle cx="147" cy="361" r="2.2" fill="#d88a42" />`;
  }
  if (prop === "chocoBits") {
    return `
      <g transform="translate(102, 334) rotate(-18)">
        <path d="M-12,-6 L8,-10 L14,6 L-8,10 Z" fill="#3c1e12" stroke="#200e06" stroke-width="2" stroke-linejoin="round" />
        <path d="M-8,-4 L5,-6" stroke="#7a4c34" stroke-width="1.4" stroke-linecap="round" />
      </g>
      <g transform="translate(134, 358) rotate(22)">
        <path d="M-9,-4 L8,-6 L6,6 L-8,4 Z" fill="#4d2817" stroke="#200e06" stroke-width="1.8" stroke-linejoin="round" />
      </g>`;
  }
  return `
    <g transform="translate(104, 338) rotate(-28)">
      <path d="M-18,0 C-8,-6 8,-4 20,2" fill="none" stroke="#4a2c16" stroke-width="3.6" stroke-linecap="round" />
      <path d="M-16,-1 C-6,-6 8,-4 18,1" fill="none" stroke="#7c5234" stroke-width="1.1" stroke-linecap="round" />
    </g>
    <circle cx="130" cy="354" r="3" fill="#c99652" opacity="0.8" />
    <circle cx="139" cy="360" r="2.2" fill="#b07632" opacity="0.8" />`;
}

function garnishMarkup(type: ProductTheme["garnish"], p: string) {
  if (type === "classic") {
    return `
      <g id="${p}garnish-sub" opacity="0" transform="translate(346, 166) scale(0.4)">
        <circle cx="0" cy="0" r="15" fill="#7c4228" stroke="#2e1b12" stroke-width="2.1" />
        <circle cx="-4" cy="-5" r="4" fill="#a86342" opacity="0.65" />
      </g>
      <g id="${p}garnish-main" opacity="0" transform="translate(292, 174) scale(0.5)">
        <path d="M-6,-10 C-30,-38 -46,-62 -56,-74 C-68,-46 -56,-14 -20,0 Z" fill="url(#${p}leafDark)" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M-10,-8 C-16,-44 0,-64 16,-70 C36,-52 34,-20 12,-4 Z" fill="url(#${p}leafDark)" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M10,-8 C30,-42 54,-58 76,-58 C78,-28 54,-2 18,8 Z" fill="url(#${p}leafDark)" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M-4,-2 C-40,-22 -78,-10 -98,18 C-62,34 -24,26 -2,8 Z" fill="url(#${p}leafLight)" stroke="#2e1b12" stroke-width="2.3" stroke-linejoin="round" />
        <path d="M6,0 C44,-14 78,6 96,54 C54,66 18,48 4,14 Z" fill="url(#${p}leafLight)" stroke="#2e1b12" stroke-width="2.3" stroke-linejoin="round" />
      </g>
      <g id="${p}garnish-top" opacity="0" transform="translate(278, 198) scale(0.3)">
        <ellipse cx="0" cy="0" rx="22" ry="19" fill="url(#${p}nut)" stroke="#2e1b12" stroke-width="2.2" />
        <ellipse cx="-6" cy="-5" rx="5.5" ry="3.6" fill="#f0d4bd" opacity="0.58" />
      </g>`;
  }
  if (type === "chocolate") {
    return `
      <g id="${p}garnish-sub" opacity="0" transform="translate(348, 168) scale(0.4)">
        <path d="M-14,-4 C-4,-28 24,-28 28,-12 C14,-6 2,8 -14,-4 Z" fill="url(#${p}leafLight)" stroke="#2e1b12" stroke-width="2" />
      </g>
      <g id="${p}garnish-main" opacity="0" transform="translate(292, 178) scale(0.5)">
        <g transform="rotate(-14 -24 -12)">
          <rect x="-52" y="-56" width="58" height="48" rx="7" fill="#3a1e12" stroke="#2e1b12" stroke-width="2.3" />
          <rect x="-46" y="-50" width="21" height="16" rx="2.5" fill="#5e3421" />
          <rect x="-21" y="-50" width="21" height="16" rx="2.5" fill="#5e3421" />
          <rect x="-46" y="-30" width="21" height="16" rx="2.5" fill="#5e3421" />
          <rect x="-21" y="-30" width="21" height="16" rx="2.5" fill="#5e3421" />
        </g>
        <g transform="rotate(12 22 4)">
          <rect x="-4" y="-34" width="56" height="46" rx="7" fill="#2f170d" stroke="#2e1b12" stroke-width="2.3" />
          <rect x="2" y="-28" width="20" height="15" rx="2.5" fill="#552e1c" />
          <rect x="26" y="-28" width="20" height="15" rx="2.5" fill="#552e1c" />
          <rect x="2" y="-9" width="20" height="15" rx="2.5" fill="#552e1c" />
          <rect x="26" y="-9" width="20" height="15" rx="2.5" fill="#552e1c" />
        </g>
      </g>
      <g id="${p}garnish-top" opacity="0" transform="translate(274, 198) scale(0.3)">
        <path d="M-24,8 C-16,-22 14,-28 24,-6 C20,8 4,14 -8,8 C-12,6 -12,-2 -4,-2 C4,-2 8,2 4,8" fill="#59301c" stroke="#2e1b12" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
      </g>`;
  }
  if (type === "oreo") {
    return `
      <g id="${p}garnish-sub" opacity="0" transform="translate(348, 174) scale(0.4)">
        <circle cx="0" cy="0" r="14" fill="#2d2624" stroke="#181412" stroke-width="2" />
        <circle cx="0" cy="0" r="8" fill="none" stroke="#625854" stroke-width="1.4" stroke-dasharray="2 2" />
      </g>
      <g id="${p}garnish-main" opacity="0" transform="translate(292, 168) scale(0.5)">
        <g transform="rotate(-12)">
          <ellipse cx="0" cy="14" rx="54" ry="30" fill="#1d1816" stroke="#120f0e" stroke-width="2.4" />
          <ellipse cx="0" cy="4" rx="51" ry="28" fill="#faf5ec" stroke="#2e1b12" stroke-width="1.5" />
          <ellipse cx="0" cy="-10" rx="54" ry="31" fill="#2e2725" stroke="#120f0e" stroke-width="2.4" />
          <ellipse cx="0" cy="-10" rx="40" ry="22" fill="none" stroke="#5b514d" stroke-width="2.2" stroke-dasharray="4 4" />
          <ellipse cx="0" cy="-10" rx="22" ry="11" fill="none" stroke="#6c615d" stroke-width="2" />
          <path d="M-12,-10 H12 M0,-17 V-3" stroke="#7c706b" stroke-width="2" stroke-linecap="round" />
        </g>
      </g>
      <g id="${p}garnish-top" opacity="0" transform="translate(242, 194) scale(0.3)">
        <path d="M-20,6 C-12,-16 14,-20 22,-4 C12,12 -6,18 -20,6 Z" fill="#2b2523" stroke="#151210" stroke-width="2" />
        <path d="M-12,2 C-4,-6 6,-8 14,-2" fill="none" stroke="#faf5ec" stroke-width="4" stroke-linecap="round" />
      </g>`;
  }
  if (type === "strawberry") {
    return `
      <g id="${p}garnish-sub" opacity="0" transform="translate(332, 168) scale(0.4)">
        <path d="M0,-8 C18,-36 48,-36 62,-20 C44,4 18,12 0,-8 Z" fill="url(#${p}leafLight)" stroke="#2e1b12" stroke-width="2.2" />
      </g>
      <g id="${p}garnish-main" opacity="0" transform="translate(292, 172) scale(0.5)">
        <g transform="rotate(-14 -24 -10)">
          <path d="M-20,-42 C10,-42 26,-16 16,18 C8,38 -10,48 -20,52 C-30,48 -48,38 -56,18 C-66,-16 -50,-42 -20,-42 Z" fill="#d92b33" stroke="#2e1b12" stroke-width="2.6" />
          <ellipse cx="-34" cy="-14" rx="8" ry="16" fill="#ff9e9e" opacity="0.42" transform="rotate(-16 -34 -14)" />
          <g fill="#fde0a6">
            <ellipse cx="-34" cy="-14" rx="2.6" ry="4" /><ellipse cx="-10" cy="-14" rx="2.6" ry="4" />
            <ellipse cx="-22" cy="4" rx="2.6" ry="4" /><ellipse cx="-38" cy="14" rx="2.6" ry="4" />
            <ellipse cx="-6" cy="14" rx="2.6" ry="4" /><ellipse cx="-22" cy="28" rx="2.5" ry="3.8" />
          </g>
          <path d="M-20,-34 C-34,-34 -46,-26 -54,-24 C-48,-40 -36,-48 -24,-50 C-28,-60 -24,-68 -20,-70 C-16,-68 -12,-60 -16,-50 C-4,-48 8,-40 14,-24 C6,-26 -6,-34 -20,-34 Z" fill="#5b9a3e" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
        </g>
        <g transform="translate(36, 18) rotate(24)">
          <path d="M0,-28 C20,-28 32,-8 22,18 C12,32 4,38 0,40 C-4,38 -12,32 -22,18 C-32,-8 -20,-28 0,-28 Z" fill="#f7cfd0" stroke="#2e1b12" stroke-width="2.3" />
          <path d="M0,-24 C16,-24 26,-6 18,16 C10,28 2,33 0,34 C-2,33 -10,28 -18,16 C-26,-6 -16,-24 0,-24 Z" fill="#e64e54" />
          <path d="M0,-12 C6,-12 9,-2 0,18 C-9,-2 -6,-12 0,-12 Z" fill="#ffe2e2" />
        </g>
      </g>
      <g id="${p}garnish-top" opacity="0" transform="translate(262, 198) scale(0.3)">
        <path d="M-26,6 C-16,-22 10,-26 24,-10 C12,14 -8,22 -26,6 Z" fill="url(#${p}leafDark)" stroke="#2e1b12" stroke-width="2.2" />
      </g>`;
  }
  if (type === "blueberry") {
    return `
      <g id="${p}garnish-sub" opacity="0" transform="translate(338, 166) scale(0.4)">
        <path d="M-4,-4 C14,-34 46,-36 60,-18 C42,6 16,14 -4,-4 Z" fill="url(#${p}leafLight)" stroke="#2e1b12" stroke-width="2.2" />
      </g>
      <g id="${p}garnish-main" opacity="0" transform="translate(292, 178) scale(0.5)">
        <circle cx="-30" cy="-10" r="28" fill="#523f85" stroke="#2e1b12" stroke-width="2.6" />
        <ellipse cx="-40" cy="-20" rx="7" ry="11" fill="#a894e0" opacity="0.48" transform="rotate(-24 -40 -20)" />
        <path d="M-38,-35 L-30,-27 L-22,-35" stroke="#231842" stroke-width="3.2" fill="none" stroke-linecap="round" />
        <circle cx="24" cy="-6" r="26" fill="#463375" stroke="#2e1b12" stroke-width="2.6" />
        <ellipse cx="15" cy="-15" rx="6" ry="10" fill="#9c89d6" opacity="0.45" transform="rotate(-24 15 -15)" />
        <path d="M17,-29 L24,-22 L31,-29" stroke="#1e143a" stroke-width="3" fill="none" stroke-linecap="round" />
        <circle cx="-4" cy="18" r="30" fill="#634ea0" stroke="#2e1b12" stroke-width="2.6" />
        <ellipse cx="-14" cy="7" rx="8" ry="12" fill="#beb0eb" opacity="0.52" transform="rotate(-24 -14 7)" />
        <path d="M-12,-9 L-4,-1 L4,-9" stroke="#241942" stroke-width="3.4" fill="none" stroke-linecap="round" />
      </g>
      <g id="${p}garnish-top" opacity="0" transform="translate(262, 198) scale(0.3)">
        <circle cx="0" cy="0" r="18" fill="#493678" stroke="#2e1b12" stroke-width="2.3" />
        <ellipse cx="-6" cy="-6" rx="5" ry="7" fill="#a894e0" opacity="0.48" transform="rotate(-24 -6 -6)" />
      </g>`;
  }
  if (type === "biscoff") {
    return `
      <g id="${p}garnish-sub" opacity="0" transform="translate(340, 174) scale(0.4)">
        <g transform="rotate(24)">
          <rect x="-32" y="-18" width="64" height="36" rx="7" fill="#c97a36" stroke="#2e1b12" stroke-width="2.4" />
          <rect x="-24" y="-11" width="48" height="22" rx="3" stroke="#f8d8b0" stroke-width="2" fill="none" opacity="0.7" />
        </g>
      </g>
      <g id="${p}garnish-main" opacity="0" transform="translate(288, 170) scale(0.5)">
        <g transform="rotate(-20 -16 -8)">
          <rect x="-66" y="-38" width="104" height="60" rx="12" fill="#dc8e46" stroke="#2e1b12" stroke-width="2.8" />
          <rect x="-54" y="-26" width="80" height="36" rx="5" stroke="#fae0be" stroke-width="2.5" fill="none" opacity="0.78" />
          <path d="M-38,-8 H10" stroke="#fae0be" stroke-width="3.2" stroke-linecap="round" opacity="0.88" />
        </g>
        <g transform="rotate(14 18 14)">
          <rect x="-36" y="-22" width="106" height="62" rx="12" fill="#c6722d" stroke="#2e1b12" stroke-width="2.8" />
          <rect x="-24" y="-10" width="82" height="38" rx="5" stroke="#fae0be" stroke-width="2.5" fill="none" opacity="0.78" />
          <path d="M-6,9 H42" stroke="#fae0be" stroke-width="3.2" stroke-linecap="round" opacity="0.88" />
        </g>
      </g>
      <g id="${p}garnish-top" opacity="0" transform="translate(258, 200) scale(0.3)">
        <circle cx="0" cy="0" r="14" fill="#a6581e" stroke="#2e1b12" stroke-width="2" />
        <circle cx="14" cy="-6" r="9" fill="#d88a42" stroke="#2e1b12" stroke-width="1.8" />
      </g>`;
  }
  return `
    <g id="${p}garnish-sub" opacity="0" transform="translate(342, 168) scale(0.4)">
      <path d="M-24,8 C-8,-14 18,-18 32,0" fill="none" stroke="#4a2c16" stroke-width="6" stroke-linecap="round" />
    </g>
    <g id="${p}garnish-main" opacity="0" transform="translate(292, 174) scale(0.5)">
      <path d="M-48,18 C-56,-4 -32,-20 -16,-14 C-16,-36 16,-44 26,-22 C48,-24 58,-2 48,18 C24,30 -24,30 -48,18 Z" fill="#fffaf0" stroke="#2e1b12" stroke-width="2.6" stroke-linejoin="round" />
      <path d="M-28,6 C-16,-18 16,-18 28,6" fill="none" stroke="#e7cfab" stroke-width="3.2" stroke-linecap="round" />
      <circle cx="-12" cy="-2" r="2.2" fill="#4a2c16" /><circle cx="14" cy="-6" r="2" fill="#4a2c16" />
    </g>
    <g id="${p}garnish-top" opacity="0" transform="translate(260, 198) scale(0.3)">
      <path d="M-18,12 C-8,-12 16,-16 26,0 C12,18 -6,22 -18,12 Z" fill="url(#${p}leafLight)" stroke="#2e1b12" stroke-width="2.2" />
    </g>`;
}

function topToolMarkup(toolType: ToolType, t: ProductTheme, p: string) {
  if (toolType === "spreadSpoon") {
    return `
      <g id="${p}tool-finish" opacity="0">
        <g transform="rotate(-14)">
          <path d="M18,-6 C46,-26 84,-52 108,-68" stroke="#2e1b12" stroke-width="11" stroke-linecap="round" />
          <path d="M18,-6 C46,-26 84,-52 108,-68" stroke="url(#${p}rosewood)" stroke-width="6.5" stroke-linecap="round" />
          <ellipse cx="0" cy="4" rx="34" ry="13" fill="url(#${p}steel)" stroke="#2e1b12" stroke-width="2.2" />
          <ellipse cx="-2" cy="3" rx="27" ry="9" fill="${t.top2}" />
          <path d="M-24,4 C-14,-8 12,-9 22,2 C10,11 -14,11 -24,4 Z" fill="${t.top1}" />
          <ellipse cx="-8" cy="0" rx="8" ry="3" fill="${t.topHi}" opacity="0.6" />
          <path d="M-18,12 C-8,22 8,24 16,14 Z" fill="${t.top2}" opacity="0.92" />
        </g>
      </g>`;
  }
  if (toolType === "paletteKnife") {
    return `
      <g id="${p}tool-finish" opacity="0">
        <g transform="rotate(-12)">
          <path d="M50,-48 C58,-54 70,-50 74,-40 L42,-16 L28,-28 Z" fill="url(#${p}rosewood)" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
          <circle cx="56" cy="-37" r="2.2" fill="#e5b869" stroke="#2e1b12" stroke-width="1" />
          <path d="M35,-22 L18,-8 L4,2" stroke="#2e1b12" stroke-width="6" stroke-linecap="round" />
          <path d="M35,-22 L18,-8 L4,2" stroke="url(#${p}steel)" stroke-width="3" stroke-linecap="round" />
          <path d="M6,-2 L-56,12 C-64,14 -62,22 -52,22 L12,8 C16,6 13,0 6,-2 Z" fill="url(#${p}steel)" stroke="#2e1b12" stroke-width="2" stroke-linejoin="round" />
          <path d="M-54,20 C-40,30 -16,28 4,14 C10,10 12,14 4,20 C-14,34 -38,34 -54,24 Z" fill="${t.top1}" stroke="#2e1b12" stroke-width="1.6" stroke-linejoin="round" />
          <path d="M-40,22 C-28,25 -16,22 -6,17" fill="none" stroke="${t.topHi}" stroke-width="2.2" stroke-linecap="round" opacity="0.7" />
        </g>
      </g>`;
  }
  if (toolType === "pitcher") {
    return `
      <g id="${p}tool-finish" opacity="0">
        <g transform="rotate(-18)">
          <path d="M28,-48 C50,-48 54,-18 32,-12" fill="none" stroke="#2e1b12" stroke-width="7" stroke-linecap="round" />
          <path d="M28,-48 C50,-48 54,-18 32,-12" fill="none" stroke="url(#${p}rosewood)" stroke-width="3.6" stroke-linecap="round" />
          <path d="M-24,-54 C-10,-58 14,-58 28,-52 L24,-6 C12,0 -14,0 -24,-8 L-34,-42 C-38,-46 -30,-52 -24,-54 Z" fill="#faf3e8" stroke="#2e1b12" stroke-width="2.3" stroke-linejoin="round" />
          <ellipse cx="0" cy="-52" rx="24" ry="6" fill="${t.top2}" stroke="#2e1b12" stroke-width="1.8" />
          <path d="M12,-42 L10,-12" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.75" />
          <path d="M-32,-44 C-44,-26 -42,8 -38,54" fill="none" stroke="${t.top2}" stroke-width="10" stroke-linecap="round" />
          <path d="M-31,-42 C-41,-26 -40,6 -37,50" fill="none" stroke="${t.topHi}" stroke-width="2.8" stroke-linecap="round" opacity="0.6" />
        </g>
      </g>`;
  }
  if (toolType === "scoop") {
    return `
      <g id="${p}tool-finish" opacity="0">
        <g>
          <path d="M26,-26 L92,-46" stroke="#2e1b12" stroke-width="8" stroke-linecap="round" />
          <path d="M26,-26 L92,-46" stroke="url(#${p}steel)" stroke-width="4" stroke-linecap="round" />
          <path d="M-28,-22 C-26,0 -8,10 14,6 C28,2 32,-16 26,-28 Z" fill="url(#${p}steel)" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
          <ellipse cx="0" cy="-22" rx="26" ry="8" fill="${t.top2}" stroke="#2e1b12" stroke-width="1.8" />
        </g>
        <g id="${p}chunk-particles"></g>
      </g>`;
  }
  if (toolType === "pipingBag") {
    return `
      <g id="${p}tool-finish" opacity="0">
        <g transform="rotate(14)">
          <path d="M-6,-2 L-16,-24 L26,-116 C30,-124 44,-120 42,-110 L10,-22 Z" fill="#fffaf2" stroke="#2e1b12" stroke-width="2.3" stroke-linejoin="round" />
          <path d="M-10,-20 L10,-20 L4,4 L-4,4 Z" fill="url(#${p}steel)" stroke="#2e1b12" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M0,4 C-2,12 2,16 0,22" fill="none" stroke="${t.top1}" stroke-width="6" stroke-linecap="round" />
          <path d="M10,-86 L-4,-34" stroke="#e8dcc8" stroke-width="2" stroke-linecap="round" />
        </g>
      </g>`;
  }
  return `
    <g id="${p}tool-finish" opacity="0">
      <g>
        <path d="M36,-14 L96,-26" stroke="#2e1b12" stroke-width="6.5" stroke-linecap="round" />
        <path d="M36,-14 L96,-26" stroke="url(#${p}steel)" stroke-width="3.2" stroke-linecap="round" />
        <path d="M-36,-18 C-34,4 -18,14 0,14 C18,14 34,4 36,-18 Z" fill="#d8d2cb" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
        <ellipse cx="0" cy="-18" rx="37" ry="10" fill="url(#${p}steel)" stroke="#2e1b12" stroke-width="2.1" />
        <ellipse cx="0" cy="-18" rx="31" ry="7.2" fill="${t.top2}" />
      </g>
      <g id="${p}chunk-particles"></g>
    </g>`;
}

function topSurfaceMarkup(cfg: BuildConfig, p: string, seamlessDrip: boolean) {
  const t = cfg.theme;
  const topSeeds = t.seeds
    ? `<g fill="#fde0a6" opacity="0.9">
        <ellipse cx="188" cy="196" rx="1.7" ry="2.3" /><ellipse cx="228" cy="210" rx="1.7" ry="2.3" />
        <ellipse cx="268" cy="226" rx="1.7" ry="2.3" /><ellipse cx="312" cy="218" rx="1.7" ry="2.3" />
        <ellipse cx="358" cy="204" rx="1.7" ry="2.3" /><ellipse cx="404" cy="194" rx="1.7" ry="2.3" />
        <ellipse cx="286" cy="186" rx="1.5" ry="2.1" /><ellipse cx="242" cy="188" rx="1.5" ry="2.1" />
      </g>`
    : "";

  const blueberryChunks = t.blueberryChunks
    ? `<g fill="#2e1f54" stroke="#1e133b" stroke-width="1.2" opacity="0.88">
        <circle cx="204" cy="202" r="5.5" /><circle cx="246" cy="218" r="6" />
        <circle cx="294" cy="232" r="5.5" /><circle cx="348" cy="214" r="6" />
        <circle cx="392" cy="198" r="5" /><circle cx="266" cy="186" r="5" />
        <circle cx="332" cy="188" r="5.5" />
      </g>
      <g fill="#b9a8ea" opacity="0.55">
        <circle cx="202" cy="200" r="1.8" /><circle cx="244" cy="216" r="2" />
        <circle cx="292" cy="230" r="1.8" /><circle cx="346" cy="212" r="2" />
      </g>`
    : "";

  if (t.topMode === "ganache" || t.topMode === "compote" || t.topMode === "spread") {
    const spreadWaves =
      t.topMode === "spread"
        ? `<path d="M168,196 C214,178 268,176 322,188 C364,198 408,196 436,190" fill="none" stroke="${t.topHi}" stroke-width="4" stroke-linecap="round" opacity="0.45" />
           <path d="M198,218 C242,204 294,218 336,204 C368,194 398,202 418,204" fill="none" stroke="${t.top3}" stroke-width="2.4" stroke-linecap="round" opacity="0.3" />`
        : `<path d="M172,188 C218,174 268,166 316,164 C354,164 392,174 422,184" fill="none" stroke="${t.topHi}" stroke-width="5.2" stroke-linecap="round" opacity="0.46" />
           <ellipse cx="222" cy="196" rx="22" ry="7" fill="#ffffff" opacity="0.22" transform="rotate(-8 222 196)" />
           <ellipse cx="362" cy="186" rx="24" ry="7" fill="#ffffff" opacity="0.18" transform="rotate(8 362 186)" />`;

    if (seamlessDrip) {
      const profile = getDripProfile(cfg.flavour);
      const initialD = buildSeamlessGlazePath(profile, profile.drips.map(() => 6));
      const shines = profile.drips
        .map(
          (dr, i) =>
            `<ellipse id="${p}drip-shine-${i}" cx="${(dr.cx - dr.halfW * 0.28).toFixed(1)}" cy="${(dr.rimY + 12).toFixed(1)}" rx="${Math.max(2, dr.halfW * 0.18).toFixed(1)}" ry="6.5" fill="#ffffff" opacity="0" />`
        )
        .join("");
      const shadows = profile.drips
        .map(
          (dr, i) =>
            `<ellipse id="${p}drip-shadow-${i}" cx="${(dr.cx + 1.5).toFixed(1)}" cy="${(dr.rimY + 10).toFixed(1)}" rx="${(dr.halfW * 0.72).toFixed(1)}" ry="3.2" fill="#2e1b12" opacity="0" />`
        )
        .join("");
      return `
        <g>${shadows}</g>
        <path id="${p}seamless-glaze" d="${initialD}" fill="url(#${p}topGrad)" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" />
        ${spreadWaves}
        ${topSeeds}
        ${blueberryChunks}
        <g>${shines}</g>`;
    }

    return `
      <path d="M130,188 C180,171 236,158 290,150 C302,147 314,148 326,151 C376,161 426,174 462,186 C471,190 474,200 469,210 C454,216 446,230 438,242 C430,252 420,232 410,222 C398,228 388,242 378,256 C368,268 356,238 348,228 C334,234 318,248 308,268 C298,284 282,280 272,262 C260,246 248,238 238,256 C226,274 214,250 204,234 C192,226 178,242 166,232 C154,224 146,210 132,206 C124,200 124,193 130,188 Z" fill="url(#${p}topGrad)" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
      ${spreadWaves}
      ${topSeeds}
      ${blueberryChunks}`;
  }

  if (t.topMode === "vanillaSwirl") {
    return `
      <path d="M132,188 C182,171 236,158 290,150 C302,147 314,148 326,151 C376,161 426,174 462,186 C470,189 472,196 468,202 C412,224 352,244 292,262 C282,264 272,263 262,258 C214,238 170,218 130,202 C124,198 126,191 132,188 Z" fill="url(#${p}topGrad)" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
      <path id="${p}swirl-ribbon" d="M174,196 C214,174 292,166 364,180 C414,190 416,212 372,226 C318,244 252,244 222,224 C198,208 214,192 262,190 C302,188 334,200 322,212 C310,222 280,222 272,212" fill="none" stroke="#e4c9a2" stroke-width="7" stroke-linecap="round" stroke-dasharray="640" stroke-dashoffset="640" opacity="0.92" />`;
  }

  if (t.topMode === "crumble") {
    return `
      <path d="M130,188 C180,171 236,158 290,150 C302,147 314,148 326,151 C376,161 426,174 462,186 C470,189 472,198 468,206 C446,216 414,230 374,244 C338,256 306,272 283,276 C262,272 228,254 196,238 C164,222 142,214 130,206 C124,200 125,192 130,188 Z" fill="url(#${p}topGrad)" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
      <g fill="${t.crumb}" stroke="#14100e" stroke-width="1.2">
        <polygon points="158,198 172,194 176,204 162,208" />
        <polygon points="196,212 212,208 218,220 202,224" />
        <polygon points="244,226 260,222 266,236 248,238" />
        <polygon points="292,240 310,236 314,250 296,252" />
        <polygon points="338,220 356,216 360,228 342,232" />
        <polygon points="384,206 402,202 406,214 388,218" />
        <polygon points="236,184 252,180 256,192 240,194" />
        <polygon points="314,182 332,178 336,190 318,194" />
        <polygon points="274,204 290,200 294,212 278,214" />
      </g>`;
  }

  return `
    <path d="M132,187 C182,172 238,160 290,152 C302,149 314,150 326,153 C376,163 426,176 462,187 C468,189 471,193 470,198" fill="none" stroke="#2e1b12" stroke-width="2.3" stroke-linecap="round" />
    <path d="M290,153 C302,150 314,151 326,154 C376,164 426,177 462,188 C468,190 470,194 468,198 C458,200 448,201 438,207 C428,213 416,210 402,214 C388,218 374,226 358,231 C342,236 326,242 312,253 C300,262 292,272 283,274 C273,272 265,260 254,252 C240,242 224,238 208,230 C192,222 176,217 162,209 C152,204 144,206 136,204 C129,202 127,195 132,188 C182,173 238,161 290,153 Z" fill="url(#${p}topGrad)" />
    <g fill="${t.crumb}" opacity="0.92" filter="url(#${p}powder)">
      <ellipse cx="148" cy="208" rx="3.4" ry="2.2" /><circle cx="176" cy="217" r="2.6" />
      <ellipse cx="209" cy="232" rx="2.8" ry="1.9" /><circle cx="246" cy="250" r="2.8" />
      <ellipse cx="283" cy="275" rx="3.6" ry="2.4" /><ellipse cx="334" cy="242" rx="3.1" ry="1.9" />
      <ellipse cx="376" cy="227" rx="2.8" ry="1.8" /><ellipse cx="422" cy="213" rx="3.1" ry="2.0" />
    </g>`;
}

function commonDefsMarkup(t: ProductTheme, p: string) {
  return `
    <defs>
      <linearGradient id="${p}plateRim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" /><stop offset="55%" stop-color="#f5efe8" /><stop offset="100%" stop-color="#dfd5ca" />
      </linearGradient>
      <linearGradient id="${p}plateInner" x1="15%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stop-color="#ebe4dc" /><stop offset="45%" stop-color="#f8f4ee" /><stop offset="100%" stop-color="#e1d6ca" />
      </linearGradient>
      <linearGradient id="${p}baseL" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="${t.spongeL1 || t.crustL1}" /><stop offset="55%" stop-color="${t.spongeL2 || t.crustL2}" /><stop offset="100%" stop-color="${t.spongeL3 || t.crustL3}" />
      </linearGradient>
      <linearGradient id="${p}baseR" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${t.spongeR1 || t.crustR1}" /><stop offset="60%" stop-color="${t.spongeR2 || t.crustR2}" /><stop offset="100%" stop-color="${t.spongeR3 || t.crustR3}" />
      </linearGradient>
      <linearGradient id="${p}creamL" x1="0%" y1="0%" x2="100%" y2="80%">
        <stop offset="0%" stop-color="${t.creamL1}" /><stop offset="65%" stop-color="${t.creamL2}" /><stop offset="100%" stop-color="${t.creamL3}" />
      </linearGradient>
      <linearGradient id="${p}creamR" x1="0%" y1="0%" x2="100%" y2="60%">
        <stop offset="0%" stop-color="${t.creamR1}" /><stop offset="55%" stop-color="${t.creamR2}" /><stop offset="100%" stop-color="${t.creamR3}" />
      </linearGradient>
      <linearGradient id="${p}topGrad" x1="20%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stop-color="${t.top1}" /><stop offset="48%" stop-color="${t.top2}" /><stop offset="100%" stop-color="${t.top3}" />
      </linearGradient>
      <linearGradient id="${p}sheen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
        <stop offset="48%" stop-color="#ffffff" stop-opacity="0.45" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
      </linearGradient>
      <radialGradient id="${p}nut" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#e5bfa2" /><stop offset="55%" stop-color="#c4916c" /><stop offset="100%" stop-color="#966444" />
      </radialGradient>
      <linearGradient id="${p}leafLight" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#a8c15e" /><stop offset="100%" stop-color="#738f36" />
      </linearGradient>
      <linearGradient id="${p}leafDark" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#839c43" /><stop offset="100%" stop-color="#576d26" />
      </linearGradient>
      <linearGradient id="${p}rosewood" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#5a2b18" /><stop offset="35%" stop-color="#8d492c" /><stop offset="100%" stop-color="#421d0e" />
      </linearGradient>
      <linearGradient id="${p}steel" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f2f4f6" /><stop offset="35%" stop-color="#cfd5db" /><stop offset="65%" stop-color="#eef1f4" /><stop offset="100%" stop-color="#9aa2aa" />
      </linearGradient>
      <linearGradient id="${p}collarGlass" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.46" />
        <stop offset="28%" stop-color="#e8f3f8" stop-opacity="0.16" />
        <stop offset="65%" stop-color="#ffffff" stop-opacity="0.34" />
        <stop offset="100%" stop-color="#dce8ee" stop-opacity="0.28" />
      </linearGradient>
      <linearGradient id="${p}tamperWood" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#8c5a2b" /><stop offset="42%" stop-color="#c9935b" /><stop offset="100%" stop-color="#6e431c" />
      </linearGradient>
      <clipPath id="${p}clip-sheen"><path d="M126,150 L474,150 L474,390 L126,390 Z" /></clipPath>
      <clipPath id="${p}clip-spread"><rect id="${p}clip-rect-spread" x="118" y="138" width="0" height="215" /></clipPath>
      <clipPath id="${p}clip-radial"><ellipse id="${p}clip-ellipse-radial" cx="298" cy="212" rx="0" ry="0" /></clipPath>
      <clipPath id="${p}clip-cc-rise"><rect id="${p}clip-rect-cc-rise" x="115" y="340" width="375" height="0" /></clipPath>
      <filter id="${p}splatter" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="16" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="${p}powder" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.18" numOctaves="2" seed="11" result="pNoise" />
        <feDisplacementMap in="SourceGraphic" in2="pNoise" scale="4.2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>`;
}

export default function ProductBuildScene({ item }: { item: ProductBuildItem }) {
  const reactId = useId();
  const prefix = useMemo(() => `pm-${reactId.replace(/[^a-zA-Z0-9]/g, "")}-`, [reactId]);
  const cfg = CONFIG_BY_CODE[item.code] ?? CONFIG_BY_CODE["01"];

  const svgRef = useRef<SVGSVGElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const [caption, setCaption] = useState("Preparing fresh layers...");
  const [finished, setFinished] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [showPhoto, setShowPhoto] = useState(false);
  const [isExploded, setIsExploded] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [calloutState, setCalloutState] = useState({ bot: false, mid: false, top: false });

  const explodedRef = useRef(isExploded);
  useEffect(() => {
    explodedRef.current = isExploded;
  }, [isExploded]);

  const scrubRef = useRef<((ratio: number) => void) | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setShowPhoto(false);
    setIsExploded(false);
    setFinished(false);
    setCalloutState({ bot: false, mid: false, top: false });
  }, [item.code]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const p = prefix;
    const t = cfg.theme;
    const isTiramisu = item.category === "tiramisu";
    const isSpread = cfg.toolType === "spreadSpoon" || cfg.toolType === "paletteKnife";
    const isBerry = cfg.flavour === "strawberry" || cfg.flavour === "blueberry";
    const topClipAttr = isSpread ? `clip-path="url(#${p}clip-spread)"` : `clip-path="url(#${p}clip-radial)"`;

    const speckleMarkup = t.speckles
      ? `<g fill="${t.speckleColor}" opacity="0.72">
          <circle cx="164" cy="272" r="2.2" /><circle cx="196" cy="288" r="1.8" /><circle cx="232" cy="306" r="2.5" />
          <circle cx="268" cy="324" r="1.6" /><circle cx="316" cy="312" r="2.4" /><circle cx="358" cy="296" r="1.9" />
          <circle cx="408" cy="278" r="2.2" /><circle cx="446" cy="264" r="1.8" /><circle cx="218" cy="230" r="2.6" />
          <circle cx="262" cy="252" r="1.9" /><circle cx="312" cy="242" r="2.3" /><circle cx="364" cy="222" r="2.1" />
        </g>`
      : "";

    const vanillaMarkup = t.vanillaSpecks
      ? `<g fill="#4e321a" opacity="0.55">
          <circle cx="170" cy="252" r="1.3" /><circle cx="212" cy="282" r="1.2" /><circle cx="256" cy="308" r="1.4" />
          <circle cx="298" cy="294" r="1.2" /><circle cx="348" cy="274" r="1.3" /><circle cx="392" cy="250" r="1.2" />
        </g>`
      : "";

    const swirlMarkup = t.swirlColor
      ? isTiramisu
        ? `<path d="M148,274 C192,298 238,318 282,334 C332,318 390,298 448,276" fill="none" stroke="${t.swirlColor}" stroke-width="3.2" stroke-linecap="round" opacity="0.34" />
           <path d="M158,218 C206,240 248,256 286,266 C334,250 388,232 436,214" fill="none" stroke="${t.swirlColor}" stroke-width="3.5" stroke-linecap="round" opacity="0.36" />`
        : `<path d="M138,242 C178,264 218,282 264,308 C312,292 372,268 456,238" fill="none" stroke="${t.swirlColor}" stroke-width="5.2" stroke-linecap="round" opacity="0.32" />
           <path d="M150,278 C196,298 242,320 278,334 C332,314 390,290 446,268" fill="none" stroke="${t.swirlColor}" stroke-width="4" stroke-linecap="round" opacity="0.26" />`
      : "";

    const finishLabel =
      cfg.toolType === "spreadSpoon"
        ? `Spreading real ${cfg.flavour} compote`
        : cfg.toolType === "paletteKnife"
          ? "Spreading silky Lotus Biscoff butter"
          : cfg.toolType === "pitcher"
            ? "Pouring glossy dark chocolate ganache"
            : cfg.toolType === "scoop"
              ? "Scattering crushed Oreo cookie chunks"
              : cfg.toolType === "pipingBag"
                ? "Piping silky vanilla cream swirl"
                : "Dusting bittersweet dark cocoa";

    const steps = isTiramisu
      ? [
          { end: 0.52, caption: "Setting down the ceramic plate" },
          { end: 1.58, caption: `Laying 3 ${isBerry ? "berry-dipped" : "espresso-dipped"} sponge fingers` },
          { end: 2.52, caption: "Piping plump mascarpone cream pillows" },
          { end: 3.32, caption: "Cross-layering sponge & smoothing cream" },
          { end: 4.82, caption: finishLabel },
          { end: BASE_DURATION, caption: "Ready to serve — click ⇅ Explode to inspect" },
        ]
      : [
          { end: 0.72, caption: "Setting parchment board & square collar" },
          { end: 1.78, caption: "Packing digestive crumbs with wooden tamper" },
          { end: 2.95, caption: "Pouring silky cream cheese inside mold" },
          { end: 3.62, caption: "Chilling set & lifting off the collar" },
          { end: 4.92, caption: finishLabel },
          { end: BASE_DURATION, caption: "Ready to serve — click ⇅ Explode to inspect" },
        ];

    if (isTiramisu) {
      svg.innerHTML = `
        ${commonDefsMarkup(t, p)}
        <g id="${p}halo" opacity="0">
          <g filter="url(#${p}splatter)">
            <path d="M84,262 C52,244 48,204 74,184 C58,154 84,122 120,128 C130,88 172,70 208,92 C228,50 282,40 318,66 C354,42 408,56 430,94 C468,82 504,110 502,150 C534,162 550,200 524,232 C542,250 526,274 492,276 L118,276 C98,276 90,268 84,262 Z" fill="${t.halo1}" opacity="0.74" />
            <path d="M128,254 C106,228 112,176 148,152 C168,112 226,84 286,92 C338,78 402,102 434,146 C472,162 494,206 474,246 Z" fill="${t.halo2}" opacity="0.48" />
          </g>
        </g>
        <g id="${p}guides" opacity="0" stroke="${item.accentBorder}" stroke-width="1.4" stroke-dasharray="4 5">
          <line x1="126" y1="312" x2="126" y2="112" />
          <line x1="472" y1="316" x2="472" y2="116" />
          <line x1="284" y1="378" x2="284" y2="164" />
        </g>
        <g id="${p}plate" opacity="0">
          <ellipse cx="300" cy="404" rx="236" ry="72" fill="${t.shadow2}" opacity="0.88" />
          <ellipse cx="316" cy="422" rx="228" ry="72" fill="${t.shadow1}" opacity="0.88" />
          <path d="M29,324 C29,252 150,202 300,202 C450,202 571,252 571,324 C571,400 450,454 300,454 C150,454 29,400 29,324 Z" fill="url(#${p}plateRim)" stroke="#2e1b12" stroke-width="2.6" />
          <path d="M52,322 C52,260 163,216 300,216 C437,216 548,260 548,322 C548,386 437,434 300,434 C163,434 52,386 52,322 Z" fill="url(#${p}plateInner)" stroke="#cfc3b6" stroke-width="1.4" />
        </g>
        <g id="${p}side" opacity="0">${sidePropMarkup(t.sideProp)}</g>
        <g id="${p}sponge-1">
          <g id="${p}f1a" opacity="0">
            <path d="M126,288 L236,248 L342,296 L232,338 Z" fill="${t.spongeTop}" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
            <path d="M126,288 L232,338 L232,384 C194,366 156,348 134,332 C121,322 120,302 126,288 Z" fill="url(#${p}baseL)" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
            <g fill="${t.soak}" opacity="0.28"><circle cx="152" cy="316" r="2.2"/><circle cx="178" cy="336" r="2"/><circle cx="204" cy="352" r="2.5"/></g>
            <path id="${p}s1a" d="M126,312 L232,362 L232,384 C194,366 156,348 134,332 C124,324 122,318 126,312 Z" fill="${t.soak}" opacity="0" />
          </g>
          <g id="${p}f1b" opacity="0">
            <path d="M180,268 L296,240 L406,278 L284,362 L232,338 Z" fill="${t.spongeTop}" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
            <path d="M232,338 L284,362 L284,410 C278,410 274,409 272,408 C258,402 244,394 232,384 Z" fill="url(#${p}baseL)" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
            <path d="M284,362 L406,318 L406,368 C368,384 328,400 284,410 Z" fill="url(#${p}baseR)" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
            <path id="${p}s1b" d="M232,362 L284,386 L406,342 L406,368 C362,386 324,402 284,410 L232,384 Z" fill="${t.soak}" opacity="0" />
          </g>
          <g id="${p}f1c" opacity="0">
            <path d="M284,362 L406,278 L472,294 L350,340 Z" fill="${t.spongeTop}" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
            <path d="M406,318 L472,294 C478,310 476,336 460,345 C444,352 426,360 406,368 Z" fill="url(#${p}baseR)" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
            <path id="${p}s1c" d="M406,342 L474,316 C476,330 470,340 460,345 L406,368 Z" fill="${t.soak}" opacity="0" />
            <line x1="284" y1="362" x2="284" y2="408" stroke="#2e1b12" stroke-width="1.6" opacity="0.45" />
          </g>
          <g id="${p}soak-drips" opacity="0" fill="${t.soak}">
            <ellipse cx="192" cy="288" rx="4" ry="6" /><ellipse cx="294" cy="280" rx="5" ry="7" /><ellipse cx="394" cy="286" rx="4" ry="6" />
          </g>
        </g>
        <g id="${p}cream-1">
          <g id="${p}cream1-base" opacity="0">
            <path d="M126,258 C180,238 238,223 296,212 C356,224 416,244 472,270 C414,290 348,310 284,332 C230,308 176,282 126,258 Z" fill="${t.creamTop}" stroke="#2e1b12" stroke-width="2.0" stroke-linejoin="round" />
            <path d="M126,258 C176,282 230,308 284,332 C348,310 414,290 472,270 C478,280 478,294 473,301 C460,308 444,308 428,316 C412,324 394,324 376,333 C358,342 338,346 320,356 C304,364 292,378 284,377 C275,378 267,368 258,360 C244,348 230,348 216,338 C200,327 184,325 168,315 C152,305 138,303 128,292 C120,283 120,268 126,258 Z" fill="url(#${p}creamL)" />
            <path d="M284,332 C348,310 414,290 472,270 C478,280 478,294 473,301 C460,308 444,308 428,316 C412,324 394,324 376,333 C358,342 338,346 320,356 C304,364 292,378 284,377 Z" fill="url(#${p}creamR)" opacity="0.72" />
            ${speckleMarkup}${swirlMarkup}
            <path d="M126,258 C176,282 230,308 284,332 C348,310 414,290 472,270 C478,280 478,294 473,301 C460,308 444,308 428,316 C412,324 394,324 376,333 C358,342 338,346 320,356 C304,364 292,378 284,377 C275,378 267,368 258,360 C244,348 230,348 216,338 C200,327 184,325 168,315 C152,305 138,303 128,292 C120,283 120,268 126,258 Z" fill="none" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
          </g>
          <g>
            <ellipse id="${p}pil-0" cx="164" cy="276" rx="28" ry="18" fill="${t.creamL1}" stroke="#2e1b12" stroke-width="1.8" opacity="0" />
            <ellipse id="${p}pil-1" cx="222" cy="306" rx="30" ry="19" fill="${t.creamL1}" stroke="#2e1b12" stroke-width="1.8" opacity="0" />
            <ellipse id="${p}pil-2" cx="286" cy="322" rx="32" ry="20" fill="${t.creamL1}" stroke="#2e1b12" stroke-width="1.8" opacity="0" />
            <ellipse id="${p}pil-3" cx="352" cy="300" rx="30" ry="19" fill="${t.creamR1}" stroke="#2e1b12" stroke-width="1.8" opacity="0" />
            <ellipse id="${p}pil-4" cx="422" cy="280" rx="28" ry="18" fill="${t.creamR1}" stroke="#2e1b12" stroke-width="1.8" opacity="0" />
          </g>
        </g>
        <g id="${p}sponge-2" opacity="0">
          <path d="M126,234 C180,214 238,199 296,188 C356,200 416,219 473,244 C412,264 348,285 284,306 C228,283 176,258 126,234 Z" fill="${t.spongeTop}" stroke="#2e1b12" stroke-width="2.0" stroke-linejoin="round" />
          <path d="M210,208 L368,278 M258,196 L422,262 M170,220 L328,292" fill="none" stroke="${t.spongeLine}" stroke-width="2" stroke-linecap="round" opacity="0.52" />
          <path d="M126,234 C176,258 228,283 284,306 C348,285 412,264 473,244 C478,253 478,264 473,272 C459,279 436,288 412,296 C384,305 354,314 328,323 C308,329 295,339 284,338 C272,339 258,329 242,322 C222,314 198,301 176,290 C156,280 136,271 127,262 C122,255 122,242 126,234 Z" fill="url(#${p}baseL)" />
          <path d="M284,306 C348,285 412,264 473,244 C478,253 478,264 473,272 C459,279 436,288 412,296 C384,305 354,314 328,323 C308,329 295,339 284,338 Z" fill="url(#${p}baseR)" opacity="0.68" />
          <path d="M134,252 C162,266 192,280 224,295 C248,306 266,317 284,324 C324,312 370,296 412,282 C438,273 458,266 471,259" fill="none" stroke="${t.soak}" stroke-width="4" stroke-linecap="round" opacity="0.82" />
          <path d="M126,234 C176,258 228,283 284,306 C348,285 412,264 473,244 C478,253 478,264 473,272 C459,279 436,288 412,296 C384,305 354,314 328,323 C308,329 295,339 284,338 C272,339 258,329 242,322 C222,314 198,301 176,290 C156,280 136,271 127,262 C122,255 122,242 126,234 Z" fill="none" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
        </g>
        <g id="${p}cream-2" opacity="0">
          <path d="M290,153 C302,150 314,151 326,154 C376,164 424,176 462,188 C470,191 473,198 474,212 C475,226 476,234 473,240 C460,246 444,248 428,256 C410,264 392,264 374,274 C354,284 336,286 318,296 C302,304 292,316 284,316 C275,316 265,305 254,296 C240,284 224,282 208,272 C190,262 174,258 156,248 C142,240 131,238 126,230 C120,221 120,206 126,196 C124,192 126,189 132,188 C180,173 236,161 290,153 Z" fill="url(#${p}creamL)" />
          <path d="M290,153 C302,150 314,151 326,154 C376,164 424,176 462,188 C470,191 472,197 466,202 C412,223 352,242 294,257 C284,259 274,258 264,254 C216,235 170,216 130,200 C123,197 124,191 132,188 C180,173 236,161 290,153 Z" fill="${t.creamTop}" />
          <path d="M284,257 C346,239 410,218 468,195 C475,206 477,226 473,240 C460,246 444,248 428,256 C410,264 392,264 374,274 C354,284 336,286 318,296 C302,304 292,316 284,316 Z" fill="url(#${p}creamR)" opacity="0.72" />
          ${speckleMarkup}${swirlMarkup}
          <path d="M290,153 C302,150 314,151 326,154 C376,164 424,176 462,188 C470,191 473,198 474,212 C475,226 476,234 473,240 C460,246 444,248 428,256 C410,264 392,264 374,274 C354,284 336,286 318,296 C302,304 292,316 284,316 C275,316 265,305 254,296 C240,284 224,282 208,272 C190,262 174,258 156,248 C142,240 131,238 126,230 C120,221 120,206 126,196 C124,192 126,189 132,188 C180,173 236,161 290,153 Z" fill="none" stroke="#2e1b12" stroke-width="2.3" stroke-linejoin="round" />
        </g>
        <g id="${p}top-wrap"><g ${topClipAttr}>${topSurfaceMarkup(cfg, p, false)}</g></g>
        <g id="${p}garnish-wrap">${garnishMarkup(t.garnish, p)}</g>
        <g clip-path="url(#${p}clip-sheen)" pointer-events="none">
          <rect id="${p}sheen-bar" x="-160" y="120" width="90" height="320" transform="skewX(-22)" fill="url(#${p}sheen)" opacity="0" />
        </g>
        ${topToolMarkup(cfg.toolType, t, p)}
      `;
    } else {
      svg.innerHTML = `
        ${commonDefsMarkup(t, p)}
        <g id="${p}halo" opacity="0">
          <g filter="url(#${p}splatter)">
            <path d="M88,262 C56,244 52,202 78,182 C62,152 88,120 124,126 C134,86 176,68 212,90 C232,48 286,38 322,64 C358,40 412,54 434,92 C472,80 508,108 506,148 C538,160 554,198 528,230 C546,248 530,272 496,274 L122,274 C102,274 94,266 88,262 Z" fill="${t.halo1}" opacity="0.72" />
            <path d="M132,254 C110,228 116,176 152,152 C172,112 230,84 290,92 C342,78 406,102 438,146 C476,162 498,206 478,246 Z" fill="${t.halo2}" opacity="0.48" />
          </g>
        </g>
        <g id="${p}guides" opacity="0" stroke="${item.accentBorder}" stroke-width="1.4" stroke-dasharray="4 5">
          <line x1="126" y1="308" x2="126" y2="128" />
          <line x1="472" y1="312" x2="472" y2="132" />
          <line x1="284" y1="376" x2="284" y2="176" />
        </g>
        <g id="${p}plate" opacity="0">
          <path d="M56,348 L294,458 L544,348 L302,244 Z" fill="rgba(46,27,18,0.16)" transform="translate(8,14)" />
          <path d="M46,336 L292,452 L552,336 L300,224 Z" fill="#dcd4ca" stroke="#2e1b12" stroke-width="2.4" stroke-linejoin="round" />
          <path d="M46,336 L292,452 L292,464 L46,348 Z" fill="#b7ada1" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M292,452 L552,336 L552,348 L292,464 Z" fill="#9c9184" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M74,334 L294,436 L526,334 L300,236 Z" fill="#fbf7f1" stroke="#cfc5b9" stroke-width="1.4" stroke-linejoin="round" />
        </g>
        <g id="${p}side" opacity="0">${sidePropMarkup(t.sideProp)}</g>
        <g id="${p}collar-back" opacity="0">
          <path d="M122,190 C178,168 238,154 296,144 C358,154 418,168 476,188 L476,342 C416,320 356,304 296,294 C238,304 178,320 122,340 Z" fill="url(#${p}collarGlass)" stroke="rgba(120,145,160,0.48)" stroke-width="1.6" />
        </g>
        <g id="${p}crumb-rain" opacity="0"></g>
        <g id="${p}crust-wrap">
          <g id="${p}crust" opacity="0">
            <path d="M126,282 C180,262 238,246 296,234 C356,246 416,264 472,288 C412,312 346,336 284,356 C232,332 176,304 126,282 Z" fill="${t.crustTop}" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
            <path d="M126,282 C176,304 232,332 284,356 C346,336 412,312 472,288 C478,308 476,336 460,345 C418,364 362,386 314,404 C298,410 288,412 272,408 C226,388 176,360 134,332 C121,322 120,298 126,282 Z" fill="url(#${p}baseL)" />
            <path d="M284,356 C346,336 412,312 472,288 C478,308 476,336 460,345 C418,364 362,386 314,404 C298,410 290,411 284,409 Z" fill="url(#${p}baseR)" opacity="0.68" />
            <g fill="${t.crustL3}" opacity="0.62">
              <circle cx="146" cy="316" r="2.6" /><circle cx="168" cy="330" r="2.1" /><circle cx="188" cy="342" r="2.8" />
              <circle cx="216" cy="356" r="2.2" /><circle cx="242" cy="372" r="2.9" /><circle cx="272" cy="386" r="2.3" />
              <circle cx="304" cy="388" r="2.5" /><circle cx="336" cy="374" r="2.1" /><circle cx="368" cy="360" r="2.7" />
              <circle cx="404" cy="346" r="2.3" /><circle cx="438" cy="330" r="2.8" />
            </g>
            <path d="M126,282 C176,304 232,332 284,356 C346,336 412,312 472,288 C478,308 476,336 460,345 C418,364 362,386 314,404 C298,410 288,412 272,408 C226,388 176,360 134,332 C121,322 120,298 126,282 Z" fill="none" stroke="#2e1b12" stroke-width="2.4" stroke-linejoin="round" />
          </g>
        </g>
        <g id="${p}body-wrap">
          <g clip-path="url(#${p}clip-cc-rise)">
            <path d="M290,151 C302,148 314,149 326,152 C376,162 424,174 462,186 C472,190 475,200 475,228 C475,256 476,274 472,288 C414,312 346,336 284,356 C232,332 176,304 126,282 C122,262 122,226 126,196 C126,191 128,188 132,186 C180,171 236,159 290,151 Z" fill="url(#${p}creamL)" />
            <path d="M290,151 C302,148 314,149 326,152 C376,162 424,174 462,186 C470,189 472,196 466,202 C412,223 352,242 294,257 C284,259 274,258 264,254 C216,235 170,216 130,200 C123,197 124,191 132,186 C180,171 236,159 290,151 Z" fill="${t.creamTop}" />
            <path d="M284,257 C346,239 410,218 468,195 C475,212 476,262 472,288 C414,312 346,336 284,356 Z" fill="url(#${p}creamR)" opacity="0.72" />
            ${speckleMarkup}${vanillaMarkup}${swirlMarkup}
            <path d="M290,151 C302,148 314,149 326,152 C376,162 424,174 462,186 C472,190 475,200 475,228 C475,256 476,274 472,288 C414,312 346,336 284,356 C232,332 176,304 126,282 C122,262 122,226 126,196 C126,191 128,188 132,186 C180,171 236,159 290,151 Z" fill="none" stroke="#2e1b12" stroke-width="2.4" stroke-linejoin="round" />
          </g>
          <ellipse id="${p}meniscus" cx="296" cy="300" rx="158" ry="44" fill="${t.creamTop}" stroke="${t.swirlColor || "#cbb396"}" stroke-width="2.4" opacity="0" />
          <g id="${p}impact-ripples" opacity="0">
            <ellipse id="${p}imp-0" cx="290" cy="280" rx="14" ry="5" fill="${t.creamL1}" stroke="${t.swirlColor || "#c9af8f"}" stroke-width="2" />
            <ellipse id="${p}imp-1" cx="290" cy="280" rx="28" ry="9" fill="none" stroke="${t.swirlColor || "#cbb396"}" stroke-width="1.8" opacity="0.7" />
            <ellipse id="${p}imp-2" cx="290" cy="280" rx="44" ry="13" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.65" />
          </g>
        </g>
        <g id="${p}stream-group" opacity="0" pointer-events="none">
          <path id="${p}stream-out" d="" fill="${t.creamL3}" stroke="#2e1b12" stroke-opacity="0.28" stroke-width="2" stroke-linejoin="round" />
          <path id="${p}stream-core" d="" fill="${t.creamL1}" />
          <path id="${p}stream-swirl" d="" fill="none" stroke="${t.swirlColor || t.creamR2}" stroke-width="3.2" stroke-linecap="round" opacity="0.58" />
          <path id="${p}stream-hi" d="" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.88" />
          <g id="${p}stream-blobs"></g>
          <g id="${p}splash-mound" opacity="0">
            <ellipse cx="0" cy="0" rx="22" ry="7.5" fill="${t.creamL1}" stroke="#2e1b12" stroke-opacity="0.26" stroke-width="1.6" />
            <ellipse cx="-2" cy="-3" rx="13" ry="4.5" fill="${t.creamTop}" />
          </g>
        </g>
        <g id="${p}collar-front" opacity="0" pointer-events="none">
          <path d="M122,190 L284,264 L476,188 L476,348 L284,418 L122,338 Z" fill="url(#${p}collarGlass)" stroke="rgba(255,255,255,0.85)" stroke-width="2.2" stroke-linejoin="round" />
          <line x1="284" y1="264" x2="284" y2="418" stroke="rgba(255,255,255,0.85)" stroke-width="2.4" />
          <path d="M158,214 L212,238 L192,368 L146,346 Z" fill="#ffffff" opacity="0.24" />
          <path d="M352,242 L392,226 L380,382 L342,396 Z" fill="#ffffff" opacity="0.18" />
          <path d="M122,190 C178,168 238,154 296,144 C358,154 418,168 476,188 L284,264 Z" fill="none" stroke="rgba(120,145,160,0.6)" stroke-width="2.2" stroke-linejoin="round" />
          <rect x="466" y="254" width="14" height="32" rx="4" fill="url(#${p}steel)" stroke="#2e1b12" stroke-width="1.6" />
          <circle cx="473" cy="270" r="2.2" fill="#5e6770" />
        </g>
        <g id="${p}frost" opacity="0" fill="#ffffff" stroke="#8cb8cf" stroke-width="1">
          <path d="M168,248 L173,234 L178,248 L192,253 L178,258 L173,272 L168,258 L154,253 Z" />
          <path d="M402,216 L406,206 L410,216 L420,220 L410,224 L406,234 L402,224 L392,220 Z" />
          <path d="M276,294 L279,286 L282,294 L290,297 L282,300 L279,308 L276,300 L268,297 Z" />
        </g>
        <g id="${p}tamper" opacity="0" pointer-events="none">
          <path d="M284,186 L284,242 L308,242 L308,186 Z" fill="url(#${p}tamperWood)" stroke="#2e1b12" stroke-width="2.2" stroke-linejoin="round" />
          <ellipse cx="296" cy="184" rx="18" ry="8" fill="url(#${p}tamperWood)" stroke="#2e1b12" stroke-width="2.2" />
          <path d="M150,278 C196,260 246,246 296,236 C346,246 396,260 444,282 C394,302 338,322 284,338 C236,318 190,296 150,278 Z" fill="url(#${p}tamperWood)" stroke="#2e1b12" stroke-width="2.3" stroke-linejoin="round" />
          <path d="M150,278 L284,338 L284,350 L150,290 Z" fill="#8b5a2b" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
          <path d="M284,338 L444,282 L444,294 L284,350 Z" fill="#6f451d" stroke="#2e1b12" stroke-width="2.1" stroke-linejoin="round" />
        </g>
        <g id="${p}bowl" opacity="0" pointer-events="none">
          <g id="${p}bowl-rot">
            <path d="M36,-32 C62,-32 64,2 34,6" fill="none" stroke="#2e1b12" stroke-width="8" stroke-linecap="round" />
            <path d="M36,-32 C62,-32 64,2 34,6" fill="none" stroke="#e9dfd2" stroke-width="4" stroke-linecap="round" />
            <path d="M-46,-40 C-36,-44 26,-44 38,-38 L32,8 C22,20 -18,22 -30,8 C-38,-2 -44,-22 -52,-34 C-54,-38 -50,-39 -46,-40 Z" fill="#f3eadf" stroke="#2e1b12" stroke-width="2.4" stroke-linejoin="round" />
            <path d="M-26,6 C-12,16 14,16 28,6 L32,-34 C24,-30 16,-28 10,-28 L8,4 Z" fill="#dfd2c3" opacity="0.55" />
            <path d="M18,-28 L16,4" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.72" />
            <ellipse cx="-6" cy="-38" rx="42" ry="10.5" fill="#e6d9c9" stroke="#2e1b12" stroke-width="2.1" />
            <ellipse id="${p}bowl-cream" cx="-10" cy="-37" rx="34" ry="8" fill="${t.creamL1}" stroke="${t.swirlColor || "#cbb396"}" stroke-width="1.5" />
            <path id="${p}spout-lip" d="M-50,-36 C-56,-34 -56,-24 -48,-20 C-40,-18 -38,-28 -44,-34 Z" fill="${t.creamL1}" stroke="#2e1b12" stroke-opacity="0.28" stroke-width="1.4" />
          </g>
        </g>
        <g id="${p}top-wrap"><g ${topClipAttr}>${topSurfaceMarkup(cfg, p, true)}</g></g>
        <g id="${p}garnish-wrap">${garnishMarkup(t.garnish, p)}</g>
        <g clip-path="url(#${p}clip-sheen)" pointer-events="none">
          <rect id="${p}sheen-bar" x="-160" y="120" width="90" height="320" transform="skewX(-22)" fill="url(#${p}sheen)" opacity="0" />
        </g>
        ${topToolMarkup(cfg.toolType, t, p)}
      `;
    }

    const q = (id: string) => svg.querySelector(`#${p}${id}`);
    const halo = q("halo");
    const plate = q("plate");
    const side = q("side");
    const guides = q("guides");
    const topWrap = q("top-wrap");
    const clipRectSpread = q("clip-rect-spread");
    const clipEllipseRadial = q("clip-ellipse-radial");
    const garnishWrap = q("garnish-wrap");
    const garnishMain = q("garnish-main");
    const garnishSub = q("garnish-sub");
    const garnishTop = q("garnish-top");
    const toolFinish = q("tool-finish");
    const chunkGroup = q("chunk-particles");
    const sheenBar = q("sheen-bar");

    // Tiramisu refs
    const sponge1 = q("sponge-1");
    const f1a = q("f1a");
    const f1b = q("f1b");
    const f1c = q("f1c");
    const s1a = q("s1a");
    const s1b = q("s1b");
    const s1c = q("s1c");
    const soakDrips = q("soak-drips");
    const cream1 = q("cream-1");
    const cream1Base = q("cream1-base");
    const pillows = [0, 1, 2, 3, 4].map((i) => q(`pil-${i}`));
    const sponge2 = q("sponge-2");
    const cream2 = q("cream-2");

    // Cheesecake refs
    const collarBack = q("collar-back");
    const collarFront = q("collar-front");
    const frost = q("frost");
    const crumbRainGroup = q("crumb-rain");
    const crustWrap = q("crust-wrap");
    const crust = q("crust");
    const tamper = q("tamper");
    const bodyWrap = q("body-wrap");
    const clipRectRise = q("clip-rect-cc-rise");
    const meniscus = q("meniscus");
    const impactRipples = q("impact-ripples");
    const imp0 = q("imp-0");
    const imp1 = q("imp-1");
    const imp2 = q("imp-2");
    const streamGroup = q("stream-group");
    const streamOut = q("stream-out");
    const streamCore = q("stream-core");
    const streamSwirl = q("stream-swirl");
    const streamHi = q("stream-hi");
    const streamBlobsGroup = q("stream-blobs");
    const splashMound = q("splash-mound");
    const bowl = q("bowl");
    const bowlRot = q("bowl-rot");
    const bowlCream = q("bowl-cream");
    const spoutLip = q("spout-lip");
    const swirlRibbon = q("swirl-ribbon");
    const dripProfile = getDripProfile(cfg.flavour);
    const seamlessGlaze = q("seamless-glaze");
    const dripShines = dripProfile.drips.map((_, i) => q(`drip-shine-${i}`));
    const dripShadows = dripProfile.drips.map((_, i) => q(`drip-shadow-${i}`));

    const chunks: { el: Element; xOff: number; delay: number; speed: number; rot: number }[] = [];
    if (chunkGroup) {
      const isOreo = cfg.toolType === "scoop";
      const count = isOreo ? 18 : 28;
      for (let i = 0; i < count; i++) {
        const el = document.createElementNS(SVG_NS, isOreo ? "polygon" : "circle");
        if (isOreo) {
          el.setAttribute("points", "-5,-3 4,-5 6,3 -4,5");
          el.setAttribute("fill", i % 2 === 0 ? "#241f1d" : "#4a423e");
          el.setAttribute("stroke", "#120f0e");
          el.setAttribute("stroke-width", "1");
        } else {
          el.setAttribute("r", (1.6 + (i % 3) * 0.6).toFixed(1));
          el.setAttribute("fill", i % 3 === 0 ? t.particle1 : t.particle2);
        }
        el.setAttribute("opacity", "0");
        chunkGroup.appendChild(el);
        chunks.push({
          el,
          xOff: ((i * 31) % 130) - 65,
          delay: (i % 7) * 0.12,
          speed: 0.72 + ((i * 17) % 9) * 0.06,
          rot: (i * 53) % 360,
        });
      }
    }

    const rainCrumbs: { el: SVGCircleElement; x: number; delay: number; speed: number }[] = [];
    if (crumbRainGroup) {
      for (let i = 0; i < 28; i++) {
        const c = document.createElementNS(SVG_NS, "circle");
        c.setAttribute("r", (2 + (i % 3) * 1.1).toFixed(1));
        c.setAttribute("fill", i % 2 === 0 ? t.crustL2 || "#b87c35" : t.crustL3 || "#8a561e");
        c.setAttribute("opacity", "0");
        crumbRainGroup.appendChild(c);
        rainCrumbs.push({
          el: c,
          x: 158 + ((i * 41) % 276),
          delay: (i % 8) * 0.09,
          speed: 0.78 + ((i * 13) % 7) * 0.07,
        });
      }
    }

    const streamBlobs: { el: Element; phase: number; xJit: number }[] = [];
    if (streamBlobsGroup) {
      for (let i = 0; i < 12; i++) {
        const isSpeck = Boolean(t.speckles) && i % 2 === 0;
        const el = document.createElementNS(SVG_NS, isSpeck ? "circle" : "ellipse");
        if (isSpeck) {
          el.setAttribute("r", (2.1 + (i % 3) * 0.6).toFixed(1));
          el.setAttribute("fill", t.speckleColor || "#2d2624");
        } else {
          el.setAttribute("rx", (4.2 + (i % 3) * 1.6).toFixed(1));
          el.setAttribute("ry", (6.5 + (i % 3) * 2.2).toFixed(1));
          el.setAttribute("fill", i % 4 === 0 && t.swirlColor ? t.swirlColor : t.creamL1);
          el.setAttribute("stroke", "#2e1b12");
          el.setAttribute("stroke-opacity", "0.22");
          el.setAttribute("stroke-width", "1");
        }
        el.setAttribute("opacity", "0");
        streamBlobsGroup.appendChild(el);
        streamBlobs.push({ el, phase: i / 12, xJit: ((i * 19) % 10) - 5 });
      }
    }

    const renderFrame = (time: number, ex: number) => {
      halo?.setAttribute("opacity", easeOutCubic(seg(time, 0.0, 0.52)).toFixed(3));
      const pPlate = easeOutBack(seg(time, 0.04, 0.56));
      plate?.setAttribute("opacity", clamp01(seg(time, 0.04, 0.22)).toFixed(3));
      plate?.setAttribute("transform", `translate(0, ${((1 - pPlate) * 26).toFixed(1)})`);
      guides?.setAttribute("opacity", (ex * 0.42).toFixed(3));

      const pSide = easeOutBack(seg(time, 0.42, 0.86));
      side?.setAttribute("opacity", clamp01(seg(time, 0.42, 0.56)).toFixed(3));
      side?.setAttribute("transform", `translate(0, ${((1 - pSide) * -20).toFixed(1)})`);

      const eTop = isTiramisu ? ex * -68 : ex * -52;
      const eGar = isTiramisu ? ex * -88 : ex * -76;

      if (isTiramisu) {
        const eS1 = ex * 26;
        const eC1 = ex * 2;
        const eS2 = ex * -22;
        const eC2 = ex * -46;

        sponge1?.setAttribute("transform", `translate(0, ${eS1.toFixed(1)})`);
        const placeFinger = (el: Element | null, fp: number, dx: number, dy: number, rot: number) => {
          if (!el) return;
          el.setAttribute("opacity", clamp01(fp * 3).toFixed(3));
          const ep = easeOutBack(fp);
          el.setAttribute(
            "transform",
            `translate(${((1 - ep) * dx).toFixed(1)}, ${((1 - ep) * dy).toFixed(1)}) rotate(${((1 - easeOutCubic(fp)) * rot).toFixed(1)} 284 326)`
          );
        };
        placeFinger(f1a, seg(time, 0.5, 0.96), -58, -44, -8);
        placeFinger(f1b, seg(time, 0.72, 1.18), 0, -56, 3);
        placeFinger(f1c, seg(time, 0.94, 1.4), 58, -44, 8);

        s1a?.setAttribute("opacity", easeOutCubic(seg(time, 1.18, 1.62)).toFixed(2));
        s1b?.setAttribute("opacity", easeOutCubic(seg(time, 1.28, 1.68)).toFixed(2));
        s1c?.setAttribute("opacity", easeOutCubic(seg(time, 1.38, 1.76)).toFixed(2));
        if (time >= 1.1 && time <= 1.68) {
          const dp = seg(time, 1.1, 1.68);
          soakDrips?.setAttribute("opacity", (Math.sin(dp * Math.PI) * 0.85).toFixed(2));
          soakDrips?.setAttribute("transform", `translate(0, ${(dp * 28).toFixed(1)})`);
        } else {
          soakDrips?.setAttribute("opacity", "0");
        }

        cream1?.setAttribute("transform", `translate(0, ${eC1.toFixed(1)})`);
        pillows.forEach((pil, i) => {
          if (!pil) return;
          const pp = seg(time, 1.64 + i * 0.12, 1.98 + i * 0.12);
          const fadeOut = 1 - seg(time, 2.24, 2.52);
          pil.setAttribute("opacity", (clamp01(pp * 2.5) * fadeOut).toFixed(3));
          const sc = 0.25 + 0.75 * easeOutBack(pp);
          const cx = pil.getAttribute("cx") ?? "0";
          const cy = pil.getAttribute("cy") ?? "0";
          pil.setAttribute("transform", `translate(${cx}, ${cy}) scale(${sc.toFixed(3)}) translate(-${cx}, -${cy})`);
        });
        cream1Base?.setAttribute("opacity", easeOutCubic(seg(time, 2.08, 2.56)).toFixed(3));

        const pS2 = seg(time, 2.48, 3.0);
        sponge2?.setAttribute("opacity", clamp01(pS2 * 3).toFixed(3));
        sponge2?.setAttribute(
          "transform",
          `translate(${((1 - easeOutCubic(pS2)) * 46).toFixed(1)}, ${((1 - easeOutCubic(pS2)) * -42 + eS2).toFixed(1)})`
        );
        applyDropTransform(cream2, seg(time, 2.94, 3.66), eC2, -88, -2.5);
      } else {
        const eCrust = ex * 22;
        const eBody = ex * -14;

        if (time < 3.15) {
          const pcIn = easeOutCubic(seg(time, 0.25, 0.68));
          const cy = (1 - pcIn) * -55;
          collarBack?.setAttribute("opacity", pcIn.toFixed(3));
          collarFront?.setAttribute("opacity", pcIn.toFixed(3));
          collarBack?.setAttribute("transform", `translate(0, ${cy.toFixed(1)})`);
          collarFront?.setAttribute("transform", `translate(0, ${cy.toFixed(1)})`);
        } else {
          const pcOut = easeInOutCubic(seg(time, 3.15, 3.72));
          const cy = pcOut * -160;
          const op = (1 - pcOut).toFixed(3);
          collarBack?.setAttribute("opacity", op);
          collarFront?.setAttribute("opacity", op);
          collarBack?.setAttribute("transform", `translate(0, ${cy.toFixed(1)})`);
          collarFront?.setAttribute("transform", `translate(0, ${cy.toFixed(1)})`);
        }

        if (time >= 2.86 && time <= 3.35) {
          frost?.setAttribute("opacity", (Math.sin(seg(time, 2.86, 3.35) * Math.PI) * 0.92).toFixed(2));
        } else {
          frost?.setAttribute("opacity", "0");
        }

        if (time >= 0.6 && time <= 1.42) {
          const rp = seg(time, 0.6, 1.42);
          const fade = Math.min(seg(time, 0.6, 0.74), 1 - seg(time, 1.24, 1.42));
          crumbRainGroup?.setAttribute("opacity", clamp01(fade).toFixed(3));
          rainCrumbs.forEach((rc) => {
            const lt = (rp * 2.2 + rc.delay) % 1;
            rc.el.setAttribute("cx", rc.x.toFixed(1));
            rc.el.setAttribute("cy", (128 + lt * 198 * rc.speed).toFixed(1));
            rc.el.setAttribute("opacity", (lt < 0.88 ? 0.92 : 0).toFixed(2));
          });
        } else {
          crumbRainGroup?.setAttribute("opacity", "0");
        }

        crustWrap?.setAttribute("transform", `translate(0, ${eCrust.toFixed(1)})`);
        const pCrust = easeOutCubic(seg(time, 0.8, 1.42));
        crust?.setAttribute("opacity", clamp01(seg(time, 0.8, 1.0)).toFixed(3));
        const pressPulse = time >= 1.28 && time <= 1.66 ? Math.sin(seg(time, 1.28, 1.66) * Math.PI) : 0;
        const cSy = lerp(0.55, 1.0, pCrust) - pressPulse * 0.1;
        const cSx = 1 + pressPulse * 0.03;
        crust?.setAttribute("transform", `translate(296, 360) scale(${cSx.toFixed(3)}, ${cSy.toFixed(3)}) translate(-296, -360)`);

        if (time >= 1.15 && time <= 1.88) {
          const tp = seg(time, 1.15, 1.88);
          let ty = -90;
          if (tp < 0.35) ty = lerp(-90, 8, easeOutCubic(tp / 0.35));
          else if (tp < 0.65) ty = 8 + Math.sin(((tp - 0.35) / 0.3) * Math.PI) * 14;
          else ty = lerp(8, -110, easeInOutCubic((tp - 0.65) / 0.35));
          const op = Math.min(seg(time, 1.15, 1.3), 1 - seg(time, 1.72, 1.88));
          tamper?.setAttribute("opacity", clamp01(op).toFixed(3));
          tamper?.setAttribute("transform", `translate(0, ${ty.toFixed(1)})`);
        } else {
          tamper?.setAttribute("opacity", "0");
        }

        bodyWrap?.setAttribute("transform", `translate(0, ${eBody.toFixed(1)})`);
        const pRise = easeInOutCubic(seg(time, 1.88, 2.9));
        const riseHeight = pRise * 224;
        const riseY = 362 - riseHeight;
        clipRectRise?.setAttribute("y", riseY.toFixed(1));
        clipRectRise?.setAttribute("height", riseHeight.toFixed(1));

        if (time >= 1.72 && time <= 3.04) {
          const bp = seg(time, 1.72, 3.04);
          let tiltDeg = -14;
          let bowlY = -36;
          if (bp < 0.18) {
            const k = easeOutCubic(bp / 0.18);
            tiltDeg = lerp(-12, -52, k);
            bowlY = lerp(-42, 0, k);
          } else if (bp < 0.8) {
            const k = (bp - 0.18) / 0.62;
            tiltDeg = -52 - Math.sin(k * Math.PI * 2) * 5;
            bowlY = Math.sin(k * Math.PI * 2) * 4;
          } else {
            const k = easeInOutCubic((bp - 0.8) / 0.2);
            tiltDeg = lerp(-52, -10, k);
            bowlY = lerp(0, -48, k);
          }
          const bowlX = 336 + Math.sin(bp * Math.PI * 2.5) * 14;
          const fade = Math.min(seg(time, 1.72, 1.88), 1 - seg(time, 2.88, 3.04));
          bowl?.setAttribute("opacity", clamp01(fade).toFixed(3));
          bowl?.setAttribute("transform", `translate(${bowlX.toFixed(1)}, ${(98 + bowlY).toFixed(1)})`);
          bowlRot?.setAttribute("transform", `rotate(${tiltDeg.toFixed(1)})`);

          const rem = Math.max(0.18, 1 - pRise * 0.78);
          bowlCream?.setAttribute("rx", (34 * rem).toFixed(1));
          bowlCream?.setAttribute("ry", (8 * rem).toFixed(1));
          bowlCream?.setAttribute("cx", (-10 - (1 - rem) * 12).toFixed(1));

          const rad = (tiltDeg * Math.PI) / 180;
          const sx = bowlX + (-48 * Math.cos(rad) - -28 * Math.sin(rad));
          const sy = 98 + bowlY + (-48 * Math.sin(rad) + -28 * Math.cos(rad));
          const impactY = Math.max(204, Math.min(344, riseY + 12));
          const impactX = sx - 8 + Math.sin(bp * Math.PI * 5) * 8;
          const streamActive = bp > 0.1 && bp < 0.86;
          const streamFade = streamActive ? Math.min(seg(bp, 0.1, 0.18), 1 - seg(bp, 0.76, 0.86)) : 0;
          const thickness = streamFade * (11.5 - Math.max(0, bp - 0.62) * 18);

          streamGroup?.setAttribute("opacity", clamp01(streamFade).toFixed(3));
          spoutLip?.setAttribute("opacity", clamp01(streamFade * 1.1).toFixed(2));

          if (thickness > 1.2 && impactY > sy + 8) {
            const midY = (sy + impactY) * 0.5;
            const wave1 = Math.sin(bp * Math.PI * 10) * 5;
            const wave2 = Math.cos(bp * Math.PI * 8) * 4;
            const wTop = thickness * 0.95;
            const wMid = thickness * 0.72;
            const wBot = thickness * 1.05;
            const cx1 = sx - 6 + wave1;
            const cx2 = impactX + wave2;
            const c1y = sy + (midY - sy) * 0.65;
            const c2y = midY + (impactY - midY) * 0.4;

            streamOut?.setAttribute(
              "d",
              `M ${(sx - wTop).toFixed(1)},${sy.toFixed(1)} C ${(cx1 - wMid).toFixed(1)},${c1y.toFixed(1)} ${(cx2 - wMid).toFixed(1)},${c2y.toFixed(1)} ${(impactX - wBot).toFixed(1)},${impactY.toFixed(1)} L ${(impactX + wBot).toFixed(1)},${impactY.toFixed(1)} C ${(cx2 + wMid).toFixed(1)},${c2y.toFixed(1)} ${(cx1 + wMid).toFixed(1)},${c1y.toFixed(1)} ${(sx + wTop).toFixed(1)},${sy.toFixed(1)} Z`
            );
            streamCore?.setAttribute(
              "d",
              `M ${(sx - wTop * 0.76).toFixed(1)},${sy.toFixed(1)} C ${(cx1 - wMid * 0.76).toFixed(1)},${c1y.toFixed(1)} ${(cx2 - wMid * 0.76).toFixed(1)},${c2y.toFixed(1)} ${(impactX - wBot * 0.76).toFixed(1)},${impactY.toFixed(1)} L ${(impactX + wBot * 0.76).toFixed(1)},${impactY.toFixed(1)} C ${(cx2 + wMid * 0.76).toFixed(1)},${c2y.toFixed(1)} ${(cx1 + wMid * 0.76).toFixed(1)},${c1y.toFixed(1)} ${(sx + wTop * 0.76).toFixed(1)},${sy.toFixed(1)} Z`
            );
            streamSwirl?.setAttribute(
              "d",
              `M ${sx.toFixed(1)},${sy.toFixed(1)} C ${cx1.toFixed(1)},${c1y.toFixed(1)} ${cx2.toFixed(1)},${c2y.toFixed(1)} ${impactX.toFixed(1)},${impactY.toFixed(1)}`
            );
            streamHi?.setAttribute(
              "d",
              `M ${(sx - wTop * 0.35).toFixed(1)},${sy.toFixed(1)} C ${(cx1 - wMid * 0.35).toFixed(1)},${c1y.toFixed(1)} ${(cx2 - wMid * 0.35).toFixed(1)},${c2y.toFixed(1)} ${(impactX - wBot * 0.32).toFixed(1)},${(impactY - 4).toFixed(1)}`
            );

            splashMound?.setAttribute("opacity", clamp01(streamFade).toFixed(2));
            const moundSquash = 1 + Math.sin(bp * Math.PI * 14) * 0.14;
            splashMound?.setAttribute(
              "transform",
              `translate(${impactX.toFixed(1)}, ${impactY.toFixed(1)}) scale(${moundSquash.toFixed(2)}, ${(2 - moundSquash).toFixed(2)})`
            );

            streamBlobs.forEach((b) => {
              const u = (bp * 3.4 + b.phase) % 1;
              const inv = 1 - u;
              const bx = inv * inv * inv * sx + 3 * inv * inv * u * cx1 + 3 * inv * u * u * cx2 + u * u * u * impactX + b.xJit * (0.4 + 0.5 * u);
              const by = inv * inv * inv * sy + 3 * inv * inv * u * c1y + 3 * inv * u * u * c2y + u * u * u * impactY;
              b.el.setAttribute("opacity", (u > 0.04 && u < 0.96 ? streamFade * 0.92 : 0).toFixed(2));
              b.el.setAttribute("cx", bx.toFixed(1));
              b.el.setAttribute("cy", by.toFixed(1));
              if (b.el.tagName !== "circle") {
                b.el.setAttribute("transform", `rotate(${(wave1 * 1.4).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)})`);
              }
            });

            impactRipples?.setAttribute("opacity", (streamFade * 0.88).toFixed(2));
            const rpA = (bp * 3.2) % 1;
            const rpB = (bp * 3.2 + 0.33) % 1;
            const rpC = (bp * 3.2 + 0.66) % 1;
            imp0?.setAttribute("cx", impactX.toFixed(1)); imp0?.setAttribute("cy", impactY.toFixed(1));
            imp0?.setAttribute("rx", (14 + rpA * 38).toFixed(1)); imp0?.setAttribute("ry", (4 + rpA * 12).toFixed(1));
            imp0?.setAttribute("opacity", (1 - rpA * 0.7).toFixed(2));
            imp1?.setAttribute("cx", impactX.toFixed(1)); imp1?.setAttribute("cy", impactY.toFixed(1));
            imp1?.setAttribute("rx", (16 + rpB * 64).toFixed(1)); imp1?.setAttribute("ry", (5 + rpB * 20).toFixed(1));
            imp1?.setAttribute("opacity", (1 - rpB * 0.8).toFixed(2));
            imp2?.setAttribute("cx", impactX.toFixed(1)); imp2?.setAttribute("cy", impactY.toFixed(1));
            imp2?.setAttribute("rx", (18 + rpC * 92).toFixed(1)); imp2?.setAttribute("ry", (6 + rpC * 28).toFixed(1));
            imp2?.setAttribute("opacity", (1 - rpC * 0.85).toFixed(2));
          } else {
            splashMound?.setAttribute("opacity", "0");
            impactRipples?.setAttribute("opacity", "0");
          }

          meniscus?.setAttribute("cy", Math.max(206, riseY + 4).toFixed(1));
          meniscus?.setAttribute("rx", (152 + Math.sin(bp * Math.PI * 6) * 5).toFixed(1));
          meniscus?.setAttribute("opacity", (fade * 0.9).toFixed(2));
        } else {
          bowl?.setAttribute("opacity", "0");
          streamGroup?.setAttribute("opacity", "0");
          impactRipples?.setAttribute("opacity", "0");
          meniscus?.setAttribute("opacity", "0");
        }
      }

      // Top Finish
      topWrap?.setAttribute("transform", `translate(0, ${eTop.toFixed(1)})`);
      const pTop = seg(time, 3.68, isTiramisu ? 4.82 : 4.88);
      if (isSpread) {
        clipRectSpread?.setAttribute("width", (easeInOutCubic(pTop) * 370).toFixed(1));
      } else {
        const ep = easeOutCubic(pTop);
        clipEllipseRadial?.setAttribute("rx", (ep * 214).toFixed(1));
        clipEllipseRadial?.setAttribute("ry", (ep * 142).toFixed(1));
        if (swirlRibbon) {
          swirlRibbon.setAttribute("stroke-dashoffset", ((1 - easeInOutCubic(pTop)) * 640).toFixed(1));
        }
      }

      if (!isTiramisu && seamlessGlaze) {
        const lens = dripProfile.drips.map((dr, i) => {
          const localP = seg(time, dripProfile.oozeStart + dr.delay, dripProfile.oozeStart + dripProfile.oozeSpan + dr.delay * 0.45);
          const ooze = easeOutCubic(localP);
          const wobble = localP > 0.72 && localP < 1 ? Math.sin(((localP - 0.72) / 0.28) * Math.PI) * dripProfile.wobbleAmp : 0;
          const len = 4 + ooze * (dr.maxLen - 4) + wobble;

          const sh = dripShines[i];
          if (sh) {
            sh.setAttribute("opacity", (clamp01((ooze - 0.22) * 1.6) * 0.44).toFixed(2));
            sh.setAttribute("cy", (dr.rimY + len * 0.76).toFixed(1));
            sh.setAttribute("ry", Math.max(3, Math.min(12, len * 0.17)).toFixed(1));
          }
          const sd = dripShadows[i];
          if (sd) {
            sd.setAttribute("opacity", (clamp01((ooze - 0.2) * 1.5) * 0.18).toFixed(2));
            sd.setAttribute("cy", (dr.rimY + len + 4.5).toFixed(1));
            sd.setAttribute("rx", (dr.halfW * (0.55 + ooze * 0.25)).toFixed(1));
          }
          return len;
        });
        seamlessGlaze.setAttribute("d", buildSeamlessGlazePath(dripProfile, lens));
      }

      // Finishing Tool
      if (toolFinish) {
        const tEnd = isTiramisu ? 4.86 : 4.92;
        if (time >= 3.6 && time <= tEnd) {
          const tp = seg(time, 3.6, tEnd);
          const fade = Math.min(seg(time, 3.6, 3.76), 1 - seg(time, tEnd - 0.18, tEnd));
          toolFinish.setAttribute("opacity", clamp01(fade).toFixed(3));
          if (cfg.toolType === "spreadSpoon" || cfg.toolType === "paletteKnife") {
            const tx = 148 + easeInOutCubic(tp) * 308;
            const ty = 196 + eTop + Math.sin(tp * Math.PI * 3.5) * 18;
            toolFinish.setAttribute("transform", `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${(Math.sin(tp * Math.PI * 3.5) * 6).toFixed(1)})`);
          } else if (cfg.toolType === "pitcher") {
            const tx = 314 + Math.sin(tp * Math.PI * 2) * 34;
            const ty = 132 + eTop + Math.cos(tp * Math.PI * 2) * 8;
            toolFinish.setAttribute("transform", `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${(-12 - Math.sin(tp * Math.PI) * 18).toFixed(1)})`);
          } else if (cfg.toolType === "pipingBag") {
            const angle = tp * Math.PI * 3.2;
            const rad = lerp(96, 12, tp);
            toolFinish.setAttribute(
              "transform",
              `translate(${(296 + Math.cos(angle) * rad).toFixed(1)}, ${(194 + eTop + Math.sin(angle) * rad * 0.34).toFixed(1)})`
            );
          } else {
            const sx = 296 + Math.sin(tp * Math.PI * 4) * 52;
            const sy = 104 + eTop + Math.sin(tp * Math.PI * 10) * 4;
            toolFinish.setAttribute(
              "transform",
              `translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) rotate(${(cfg.toolType === "scoop" ? -16 - Math.sin(tp * Math.PI * 4) * 14 : 0).toFixed(1)})`
            );
            chunks.forEach((ck) => {
              const lt = (tp * 2.2 + ck.delay) % 1;
              ck.el.setAttribute("transform", `translate(${(ck.xOff * 0.65).toFixed(1)}, ${(12 + lt * lt * 124 * ck.speed).toFixed(1)}) rotate(${(ck.rot + lt * 210).toFixed(1)})`);
              ck.el.setAttribute("opacity", (lt < 0.85 ? fade * 0.94 : 0).toFixed(2));
            });
          }
        } else {
          toolFinish.setAttribute("opacity", "0");
        }
      }

      // Garnish
      garnishWrap?.setAttribute("transform", `translate(0, ${eGar.toFixed(1)})`);
      const gStart = isTiramisu ? 4.74 : 4.86;
      const pMain = easeOutBack(seg(time, gStart, gStart + 0.44));
      garnishMain?.setAttribute("opacity", clamp01(seg(time, gStart, gStart + 0.14)).toFixed(3));
      garnishMain?.setAttribute("transform", `translate(292, ${(174 - (1 - pMain) * 30).toFixed(1)}) scale(${(0.45 + 0.55 * pMain).toFixed(3)})`);
      const pSub = easeOutBack(seg(time, gStart + 0.14, gStart + 0.54));
      garnishSub?.setAttribute("opacity", clamp01(seg(time, gStart + 0.14, gStart + 0.28)).toFixed(3));
      garnishSub?.setAttribute("transform", `translate(342, ${(168 - (1 - pSub) * 24).toFixed(1)}) scale(${(0.38 + 0.62 * pSub).toFixed(3)})`);
      const pTopG = easeOutBack(seg(time, gStart + 0.26, gStart + 0.66));
      garnishTop?.setAttribute("opacity", clamp01(seg(time, gStart + 0.26, gStart + 0.4)).toFixed(3));
      garnishTop?.setAttribute("transform", `translate(${isTiramisu ? 274 : 262}, ${(198 - (1 - pTopG) * 26).toFixed(1)}) scale(${(0.32 + 0.68 * pTopG).toFixed(3)})`);

      if (time >= 5.12 && time <= 5.78) {
        const sp = seg(time, 5.12, 5.78);
        sheenBar?.setAttribute("x", lerp(-120, 620, easeInOutCubic(sp)).toFixed(1));
        sheenBar?.setAttribute("opacity", (Math.sin(sp * Math.PI) * 0.65).toFixed(3));
      } else {
        sheenBar?.setAttribute("opacity", "0");
      }
    };

    let animTime = 0;
    let explodeAmount = 0;
    let lastTs: number | null = null;
    let rafId = 0;
    let lastCaption = "";
    let lastDone = false;
    let lastBot = false;
    let lastMid = false;
    let lastTop = false;

    const syncUI = (time: number) => {
      if (progressRef.current) {
        progressRef.current.style.width = `${(clamp01(time / BASE_DURATION) * 100).toFixed(1)}%`;
      }
      const isDone = time >= BASE_DURATION;
      let nextCap = steps[steps.length - 1].caption;
      if (!isDone) {
        for (const s of steps) {
          if (time < s.end) {
            nextCap = s.caption;
            break;
          }
        }
      }
      if (nextCap !== lastCaption) {
        lastCaption = nextCap;
        setCaption(nextCap);
      }
      if (isDone !== lastDone) {
        lastDone = isDone;
        setFinished(isDone);
      }
      const bot = time >= (isTiramisu ? 1.35 : 1.55);
      const mid = time >= (isTiramisu ? 2.38 : 2.85);
      const top = time >= (isTiramisu ? 4.55 : 4.65);
      if (bot !== lastBot || mid !== lastMid || top !== lastTop) {
        lastBot = bot;
        lastMid = mid;
        lastTop = top;
        setCalloutState({ bot, mid, top });
      }
    };

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      animTime = BASE_DURATION;
      renderFrame(animTime, explodedRef.current ? 1 : 0);
      syncUI(animTime);
    }

    const tick = (ts: number) => {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.08, (ts - lastTs) / 1000);
      lastTs = ts;

      if (!reduced && animTime < BASE_DURATION) {
        animTime = Math.min(BASE_DURATION, animTime + dt);
      }
      const targetEx = explodedRef.current ? 1 : 0;
      const diff = targetEx - explodeAmount;
      if (Math.abs(diff) > 0.002) {
        explodeAmount += diff * Math.min(1, dt * 8.5);
      } else {
        explodeAmount = targetEx;
      }

      renderFrame(animTime, explodeAmount);
      syncUI(animTime);

      if ((!reduced && animTime < BASE_DURATION) || Math.abs(diff) > 0.002) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId) {
        lastTs = null;
        rafId = requestAnimationFrame(tick);
      }
    };

    scrubRef.current = (ratio: number) => {
      animTime = clamp01(ratio) * BASE_DURATION;
      renderFrame(animTime, explodeAmount);
      syncUI(animTime);
      if (!reduced && animTime < BASE_DURATION) wake();
    };

    wakeRef.current = () => {
      if (explodedRef.current && animTime < BASE_DURATION) {
        animTime = BASE_DURATION;
      }
      wake();
    };

    renderFrame(animTime, explodeAmount);
    syncUI(animTime);
    if (!reduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      scrubRef.current = null;
      wakeRef.current = null;
    };
  }, [cfg, item.accentBorder, item.category, item.code, prefix, replayKey]);

  const handleToggleExplode = () => {
    setIsExploded((prev) => {
      const next = !prev;
      explodedRef.current = next;
      setTimeout(() => wakeRef.current?.(), 0);
      return next;
    });
  };

  const handleReplay = () => {
    setIsExploded(false);
    explodedRef.current = false;
    setShowPhoto(false);
    setFinished(false);
    setCalloutState({ bot: false, mid: false, top: false });
    setReplayKey((k) => k + 1);
  };

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    scrubRef.current?.((e.clientX - rect.left) / rect.width);
  };

  return (
    <div className="w-full flex flex-col items-center justify-between gap-2.5">
      {/* Compact top stage controls */}
      <div className="w-full flex items-center justify-between gap-2 flex-wrap z-10">
        <div className="inline-flex items-center gap-0.5 rounded-full bg-[#FAF3E8]/80 border border-[#2E1B12]/12 p-0.5 backdrop-blur-sm">
          <button
            type="button"
            onClick={handleReplay}
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#2E1B12]/80 hover:bg-white hover:text-[#2E1B12] transition-colors cursor-pointer"
          >
            ↻ Replay
          </button>
          <button
            type="button"
            onClick={handleToggleExplode}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
              isExploded
                ? "text-[#FAF3E8]"
                : "text-[#2E1B12]/80 hover:bg-white hover:text-[#2E1B12]"
            }`}
            style={isExploded ? { backgroundColor: item.accentBorder } : undefined}
          >
            {isExploded ? "⤓ Stack" : "⇅ Explode"}
          </button>
        </div>

        <div className="inline-flex items-center gap-0.5 rounded-full bg-[#FAF3E8]/80 border border-[#2E1B12]/12 p-0.5 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
              showLabels && !showPhoto
                ? "bg-[#2E1B12] text-[#FAF3E8]"
                : "text-[#2E1B12]/75 hover:bg-white"
            }`}
          >
            Labels
          </button>
          <button
            type="button"
            onClick={() => setShowPhoto((v) => !v)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
              showPhoto
                ? "bg-[#2E1B12] text-[#FAF3E8]"
                : "text-[#2E1B12]/75 hover:bg-white"
            }`}
          >
            Photo
          </button>
        </div>
      </div>

      {/* Kitchen method pill */}
      <span
        className="text-[10px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full bg-[#FAF3E8]/75 border"
        style={{ color: item.accentBorder, borderColor: `${item.accentBorder}40` }}
      >
        {cfg.badge}
      </span>

      {/* Stage */}
      <div className="relative w-full max-w-[330px] sm:max-w-[350px] aspect-[600/580] flex items-center justify-center">
        <svg
          ref={svgRef}
          viewBox="0 -38 600 580"
          xmlns="http://www.w3.org/2000/svg"
          className={`w-full h-full block overflow-visible select-none transition-all duration-300 ${
            showPhoto ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100"
          }`}
          aria-label={`Animated build of ${item.name}`}
        />

        {/* Box Photo Toggle */}
        <div
          className={`absolute inset-[12%] rounded-2xl overflow-hidden shadow-[0_18px_40px_rgba(46,27,18,0.14)] bg-[#FAF3E8]/92 transition-all duration-300 ${
            showPhoto
              ? "opacity-100 scale-100 pointer-events-auto"
              : "opacity-0 scale-95 pointer-events-none"
          }`}
        >
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover mix-blend-multiply"
          />
        </div>

        {/* Dynamic Callout Pills */}
        {showLabels && !showPhoto && (
          <div className="pointer-events-none absolute inset-0">
            <div
              className={`absolute right-0 max-w-[116px] rounded-[10px] bg-[#FAF3E8]/95 border border-[#2E1B12]/16 px-2 py-1.5 shadow-[0_6px_18px_rgba(46,27,18,0.1)] backdrop-blur-sm transition-all duration-500 ${
                isExploded ? "top-[7%]" : "top-[15%]"
              } ${calloutState.top ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-1.5 scale-95"}`}
            >
              <strong className="block font-display text-[10.5px] leading-tight text-[#2E1B12]">
                {cfg.callouts.top[0]}
              </strong>
              <span className="block text-[9px] leading-tight text-[#2E1B12]/68 mt-0.5">
                {cfg.callouts.top[1]}
              </span>
            </div>

            <div
              className={`absolute left-0 max-w-[116px] rounded-[10px] bg-[#FAF3E8]/95 border border-[#2E1B12]/16 px-2 py-1.5 shadow-[0_6px_18px_rgba(46,27,18,0.1)] backdrop-blur-sm transition-all duration-500 ${
                isExploded ? "top-[43%]" : "top-[46%]"
              } ${calloutState.mid ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-1.5 scale-95"}`}
            >
              <strong className="block font-display text-[10.5px] leading-tight text-[#2E1B12]">
                {cfg.callouts.mid[0]}
              </strong>
              <span className="block text-[9px] leading-tight text-[#2E1B12]/68 mt-0.5">
                {cfg.callouts.mid[1]}
              </span>
            </div>

            <div
              className={`absolute right-0 max-w-[116px] rounded-[10px] bg-[#FAF3E8]/95 border border-[#2E1B12]/16 px-2 py-1.5 shadow-[0_6px_18px_rgba(46,27,18,0.1)] backdrop-blur-sm transition-all duration-500 ${
                isExploded ? "bottom-[13%]" : "bottom-[20%]"
              } ${calloutState.bot ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-1.5 scale-95"}`}
            >
              <strong className="block font-display text-[10.5px] leading-tight text-[#2E1B12]">
                {cfg.callouts.bot[0]}
              </strong>
              <span className="block text-[9px] leading-tight text-[#2E1B12]/68 mt-0.5">
                {cfg.callouts.bot[1]}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Caption & clickable scrubber */}
      <div className="w-full max-w-[300px] flex flex-col items-center gap-1.5">
        <p className="text-[11px] font-medium text-[#2E1B12]/78 text-center min-h-[16px]">
          {showPhoto
            ? "Square 130 g box preview"
            : isExploded && finished
              ? "Exploded view — click ⤓ Stack to close layers"
              : caption}
        </p>
        <div
          onClick={handleScrub}
          role="slider"
          tabIndex={0}
          aria-label="Animation progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={finished ? 100 : 50}
          className="w-full h-1 rounded-full bg-[#2E1B12]/12 overflow-hidden cursor-pointer"
        >
          <div
            ref={progressRef}
            className="h-full w-0 rounded-full transition-[background-color] duration-300"
            style={{ backgroundColor: item.accentBorder }}
          />
        </div>
      </div>
    </div>
  );
}
