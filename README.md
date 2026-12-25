# BlockZero

Art kit and first screens for BlockZero, a cozy 2.5D daily life simulator for the browser. Everything is drawn in code as layered isometric SVG, with no 3D models and no build step.

![The BlockZero town](assets/town/preview.png)

![Eight BlockZero characters](assets/characters/cast.png)

## Try it

Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
```

- **Town** (`town/`): 67 assets assembled into a moving world (town, homes, river, hills, beach, sea and island), by day or evening, with each asset also shown on its own.
- **Home kit** (`home/`): 106 appliances and pieces of furniture with colours and on or open states, plus six furnished rooms.
- **Character creator** (`creator/`): skin, face, hair, outfit, accessories, name, age, career and traits, with four directions and a walk cycle.
- **Corner shop** (`corner-shop/`): a café, bakery, florist or bookshop with an apartment above, a look-inside view and evening light.

## What is where

| Folder | Contents |
| --- | --- |
| `src/chibi.js` | Character drawing: a config object in, SVG out |
| `src/room.js` | Isometric helpers and the bedroom |
| `src/building.js` | The corner shop, apartment and street props |
| `src/town.js` | Town assets: buildings, park, trees, roads, street items and vehicles |
| `src/world.js` | Homes, hospital, police station, mountain, lake, pond, river, beach, sea, ocean, island and boats |
| `src/scene.js` | World layout, traffic and people |
| `src/home.js` | Home items: fridges, TVs, laundry, cooling, sofas, tables, beds, bathroom, lights |
| `src/interiors.js` | Furnished rooms built from the home items |
| `assets/home` | Every home item in each colour and state, and the rooms, as SVG |
| `assets/town` | Every town asset as SVG, day and evening |
| `assets/characters/parts` | Each hairstyle, garment and accessory as its own SVG |
| `assets/characters/sprites` | Eight ready characters, four directions, idle plus eight walk frames |
| `assets/buildings` | Four shops, roof on or off, day or evening |
| `tools` | Scripts that regenerate the SVG files |

## Use a character in code

```js
const Chibi = require('./src/chibi.js');
const svg = Chibi.svg({ ...Chibi.DEFAULT, hair: 'curly', top: 'hoodie' }, { dir: 'SW', walk: 0.25 });
```

`dir` is `SE`, `SW`, `NE` or `NW`. `walk` runs from 0 to 1, and leaving it out gives the idle pose. In a page, load the file with a script tag and use the global `Chibi`.

## Use a town asset in code

```js
const Town = require('./src/town.js');
const svg = Town.svg('bakery', { night: true });
```

`Object.keys(Town.A)` lists every asset id, and each entry has its footprint in tiles (`w`, `d`). In a page, load `chibi.js`, `room.js`, `building.js`, `town.js` and `world.js` in that order and use the global `Town`. In Node, also `require('./src/world.js')` to add the homes and landscapes.

## Use a home item in code

```js
const Home = require('./src/home.js');
const svg = Home.svg('fridge-french', { c: '#c9d1d6', on: true });
```

`Home.A` lists every item with its colours (`colors`), states (`state`) and footprint (`w`, `d`). `Interiors.svg('kitchen')` in `src/interiors.js` draws a whole room.

## Regenerate the SVG files

```sh
node tools/export-characters.js assets/characters
node tools/export-buildings.js assets/buildings
node tools/export-town.js assets/town
node tools/export-home.js assets/home
```

## Drawing rules

- Isometric 2:1, one floor tile is 140 x 70 units.
- Characters sit on a 200 x 280 canvas with their feet at (100, 256).
- Ink is `#4b3832` with rounded lines, flat fills and one shade plane on the left.
