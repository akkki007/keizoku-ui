/* Keizoku's pixel set. One character is one pixel; the palette below maps it
   to a colour and "." is empty. Rows marked `mirror` hold the left half only.

   Drawn as data rather than shipped as images so they stay crisp at any size,
   weigh nothing, and can be recoloured. */

export const PALETTE = {
  k: "#1a1a18",
  r: "#c9281a",
  o: "#ff5228",
  y: "#ffaf02",
  l: "#ffdc85",
  b: "#3799fc",
  d: "#1767cf",
  c: "#b8dcff",
  g: "#1d8f60",
  m: "#7fdcb8",
  w: "#fffdf7",
  n: "#9a4a1a",
  p: "#ff9dbb",
  s: "#cbc7bc",
} as const;

interface Sprite {
  rows: string[];
  mirror?: boolean;
}

const SPRITES = {
  /* One eye painted: the wish is made, the work is still going on. */
  daruma: {
    rows: [
      ".....rrrrrr.....",
      "...rroooooorr...",
      "..rowwwwwwwwor..",
      ".rowwkkwwkkwwor.",
      ".rowkkwwwwkkwor.",
      ".rwwwwwwwwwwwwr.",
      "rowwkkwwwwsswwor",
      "rowwkkwwwwsswwor",
      "roowwwwrrwwwwoor",
      "rooowwwwwwwwooor",
      "rooookkkkkkoooor",
      "royooowwwwoooyor",
      "rooyoooyyoooyoor",
      ".rooyooyyooyoor.",
      ".rroooooooooorr.",
      "...rrrrrrrrrr...",
    ],
  },
  torii: {
    mirror: true,
    rows: [
      "rr......",
      "rrrrrrrr",
      ".ooooooo",
      ".kkkkkkk",
      "...oo...",
      "...oo..y",
      "...oo..y",
      ".rrrrrrr",
      ".ooooooo",
      "...oo...",
      "...oo...",
      "...oo...",
      "...oo...",
      "...oo...",
      "...oo...",
      "..kkkk..",
    ],
  },
  lantern: {
    mirror: true,
    rows: [
      ".....k",
      "...kkk",
      "...yyy",
      "..oooo",
      ".oolll",
      ".rrrrr",
      "oollll",
      "rrrrrr",
      "oollll",
      "rrrrrr",
      ".oolll",
      ".rrrrr",
      "..oooo",
      "...yyy",
      "...kkk",
      ".....r",
      ".....r",
    ],
  },
  pagoda: {
    mirror: true,
    rows: [
      ".......y",
      ".......y",
      "......dd",
      "....dddd",
      "..dddddd",
      "....bbbb",
      "....bbcl",
      "...ddddd",
      ".ddddddd",
      "...bbbbb",
      "...bcbbl",
      "..dddddd",
      "dddddddd",
      "..bbbbbb",
      "..bcbbkk",
      "..bbbbkk",
    ],
  },
  fuji: {
    mirror: true,
    rows: [
      ".......w",
      "......ww",
      "......ww",
      ".....www",
      ".....wcw",
      "....bwbw",
      "....bbbb",
      "...bbbdb",
      "..bbbddb",
      "..bbdddb",
      ".bbddddd",
      "bbdddddd",
      "bddddddd",
    ],
  },
  onigiri: {
    mirror: true,
    rows: [
      "......ww",
      ".....www",
      "....wwww",
      "....wwww",
      "...wwwww",
      "...wwwww",
      "..wwwwww",
      "..wwwkkk",
      ".wwwwkkk",
      ".wwwwkkk",
      ".wwwwkkk",
      ".swwwkkk",
      "..ssskkk",
    ],
  },
  tea: {
    rows: [
      "....w...w.......",
      ".....w...w......",
      "....w...w.......",
      "................",
      ".ggggggggggggg..",
      ".gmmmmmmmmmmmgg.",
      ".ggggggggggggg.g",
      ".bbbbbbbbbbbbb.b",
      ".bcbcbcbcbcbcb.b",
      ".bbbbbbbbbbbbbbb",
      "..bbbbbbbbbbbb..",
      "..dbbbbbbbbbbd..",
      "...dddddddddd...",
      "....dddddddd....",
    ],
  },
  bonsai: {
    rows: [
      ".....mmmm.......",
      "...mmgggggm.....",
      "..mgggggggggm...",
      "..gggggggggggg..",
      "....ggnngg......",
      "......nn...mmm..",
      "..mm...nn.mgggg.",
      ".mgggg.nnnggggg.",
      ".gggggnnnn......",
      "......nn........",
      ".......nn.......",
      "......nnnn......",
      "..oooooooooooo..",
      "..rrrrrrrrrrrr..",
      "...rrrrrrrrrr...",
      "...kk......kk...",
    ],
  },
  sakura: {
    mirror: true,
    rows: [
      "....pp.p",
      "...ppppp",
      "...ppppp",
      "ppp.pppp",
      "pppppppp",
      "ppppppoo",
      ".ppppooy",
      "..pppoyy",
      "...ppooy",
      "..pppppo",
      ".ppppppp",
      ".pppppp.",
      ".ppppp..",
      "..ppp...",
    ],
  },
  koi: {
    rows: [
      ".............ww.",
      "......oo....wow.",
      "....wwoowww.wo..",
      "..wwwwooowwwww..",
      ".wwkwwwooowwow..",
      ".wwwwwwwwwooww..",
      "..oowwwoowwwwww.",
      "....oowoow..wow.",
      "......ww.....ww.",
    ],
  },
  hanko: {
    rows: [
      "...kkkkkk...",
      "..knnnnnnk..",
      "..knnnnnnk..",
      "..knnnnnnk..",
      "...knnnnk...",
      "...knnnnk...",
      "..knnnnnnk..",
      ".knnnnnnnnk.",
      ".kooooooook.",
      ".oooooooooo.",
      "............",
      ".oooooooooo.",
      ".owwwowwowo.",
      ".oowooowwoo.",
      ".owwwowwowo.",
      ".oooooooooo.",
    ],
  },
  fan: {
    mirror: true,
    rows: [
      "......oo",
      "...oowoo",
      ".ooowooo",
      "oooowooy",
      "oowooowy",
      ".oowoowo",
      "..oowowo",
      "...oowoo",
      "....owoo",
      ".....ooo",
      "......nn",
      ".......n",
      ".......n",
    ],
  },
  wave: {
    rows: [
      "......wwwww.....",
      "....wwccccww....",
      "...wccbbbbccw...",
      "..wcbbbbbbbbcw..",
      ".wcbbbddddbbbw..",
      ".wbbbdd..ddbw...",
      "wcbbdd....w.w...",
      "wbbbd...........",
      "wbbdd...........",
      "bbbdd......www..",
      "bbbddd...wwccccw",
      "bbbbddddccbbbbbb",
      "dbbbbbbbbbbbdddd",
      "dddddddddddddddd",
    ],
  },
  scroll: {
    rows: [
      ".nn..........nn.",
      "nnnnnnnnnnnnnnnn",
      ".llllllllllllll.",
      "..wwwwwwwwwwww..",
      "..wkkkkkkwwwww..",
      "..wwwwwwwwwoow..",
      "..wkkkkkkkwoow..",
      "..wwwwwwwwwwww..",
      "..wkkkkkkkkkkw..",
      "..wwwwwwwwwwww..",
      "..wkkkkwwwwwww..",
      "..wwwwwwwwwwww..",
      ".llllllllllllll.",
      "nnnnnnnnnnnnnnnn",
      ".nn..........nn.",
    ],
  },
  brush: {
    rows: [
      "...........nnn",
      "..........nlnn",
      ".........nlnn.",
      "........nlnn..",
      ".......nlnn...",
      "......nlnn....",
      ".....ylnn.....",
      "....yyyn......",
      "...kyyy.......",
      "..kkky........",
      ".kkkk.........",
      ".kkk..........",
      "kk............",
    ],
  },
} satisfies Record<string, Sprite>;

export type SpriteName = keyof typeof SPRITES;

export interface SpriteShape {
  width: number;
  height: number;
  /** One path per colour: horizontal runs, so neighbours never show a seam. */
  paths: { fill: string; d: string }[];
}

function compile({ rows, mirror }: Sprite): SpriteShape {
  const full = mirror ? rows.map((row) => row + [...row].reverse().join("")) : rows;
  const runs = new Map<string, string>();
  full.forEach((row, y) => {
    for (const match of row.matchAll(/([a-z])\1*/g)) {
      const fill = PALETTE[match[1] as keyof typeof PALETTE];
      const size = match[0].length;
      runs.set(fill, `${runs.get(fill) ?? ""}M${match.index} ${y}h${size}v1h-${size}z`);
    }
  });
  return {
    width: Math.max(...full.map((row) => row.length)),
    height: full.length,
    paths: [...runs].map(([fill, d]) => ({ fill, d })),
  };
}

export const shapes = Object.fromEntries(
  Object.entries(SPRITES).map(([name, sprite]) => [name, compile(sprite)]),
) as Record<SpriteName, SpriteShape>;
