# BlockZero

Art kit, first screens and a playable demo for BlockZero, a cozy 2.5D daily life simulator for the browser. Everything is drawn in code as layered isometric SVG, with no 3D models and no build step.

![The playable home, with the real town around it](assets/play/preview.png)

![The BlockZero town](assets/town/preview.png)

![A furnished floor in the home builder](assets/build/preview.png)

![Eight BlockZero characters](assets/characters/cast.png)

## Try it

Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
```

- **Play** (`play/`): live a day in the game. Click things at home to use them (cook, eat, shower, nap, read, play guitar, call a friend, work), look after six needs and the mood, then walk into town, stop at red lights and step into 13 places. Has coins, gems, a profile, neighbours with scripted chat, a town map and a daily challenge that is the same for everyone on a UTC day. Coins, prices and rewards are placeholders, and nothing is saved between visits yet. `play/index.html#components` shows every interface piece.
- **Town** (`town/`): a moving world (town, homes, river, hills, beach, sea and island), by day or evening, with each asset also shown on its own.
- **Buy land** (in the town page): buy plots of seven kinds, build on them, and expand the city with up to four new districts. Coins, prices and amounts are placeholders. The city is saved in the browser.
- **Real estate** (in the town page): 30 assets such as plots, For Sale signs, fences, a land office, a crane and a digger.
- **Home builder** (`builder/`): a house of up to three floors to change freely. Drag the floor boxes to resize rooms (sizes in ft and sq ft), and pick walls, windows, doors, flooring, lights, fans, plants, furniture and the roof. The house is saved in the browser.
- **Insides** (in the town page): 12 places to step into, from the coffee shop to the garden park, with 32 kinds of flooring to switch between. At night the lights are on everywhere except the theatre.
- **Heritage quarter** (in the town page): temples, a masjid, a church, a stupa, a pagoda, two forts and statues.
- **Home kit** (`home/`): 106 appliances and pieces of furniture with colours and on or open states, plus six furnished rooms.
- **Character creator** (`creator/`): skin, face, hair, outfit, accessories, name, age, career and traits, with four directions and a walk cycle.
- **Corner shop** (`corner-shop/`): a café, bakery, florist or bookshop with an apartment above, a look-inside view and evening light.

## What is where

| Folder | Contents |
| --- | --- |
| `play/js/app.js` | The game screen: clock, queue of actions, rewards, travel, map |
| `play/js/flat.js`, `inside.js` | The home and the 13 places: walking, poses, what each thing does |
| `play/js/city.js`, `path.js` | The live town on a canvas, also drawn around every room, and finding a way on foot |
| `play/js/ui.js`, `icons.js` | The interface pieces and icons: plain data in, HTML or SVG out |
| `play/js/data.js`, `talk.js` | Sample player, neighbours, prices, mood formula, daily challenge and chat lines |
| `src/chibi.js` | Character drawing: a config object in, SVG out |
| `src/room.js` | Isometric helpers and the bedroom |
| `src/building.js` | The corner shop, apartment and street props |
| `src/town.js` | Town assets: buildings, park, trees, roads, street items and vehicles |
| `src/world.js` | Homes, hospital, police station, mountain, lake, pond, river, beach, sea, ocean, island and boats |
| `src/scene.js` | World layout, traffic and people |
| `src/home.js` | Home items: fridges, TVs, laundry, cooling, sofas, tables, beds, bathroom, lights |
| `src/sacred.js` | Temples, masjid, church, Buddhist places, forts and statues |
| `src/places.js` | Shop, cinema, hospital, police, office, factory and garden fittings, and the inside of 12 places |
| `src/land.js` | Plots, signs, fences and building-site pieces, and the rules for buying land and growing the city |
| `src/build.js` | Walls, windows and doors |
| `src/decor.js` | Lights, fans, indoor and outdoor plants, garden pieces and stairs |
| `src/letters.js` | Letters of the town signs as outlines, for the canvas |
| `src/house.js` | The house as plain data, and its drawing floor by floor and from outside |
| `src/floors.js` | 32 floor patterns that fill any room |
| `src/interiors.js` | Furnished rooms built from the home items |
| `assets/icons` | The interface icons as SVG; `plain/` has them without the cream edge |
| `assets/inside` | The insides, day and evening, their fittings and the floorings, as SVG |
| `assets/build` | Walls, windows, doors, floorings, lights, fans, plants, stairs, roofs and the show home, as SVG |
| `assets/home` | Every home item in each colour and state, and the rooms, as SVG |
| `assets/town` | Every town and real estate asset as SVG, day and evening |
| `assets/characters/parts` | Each hairstyle, garment and accessory as its own SVG |
| `assets/characters/sprites` | Eight ready characters, four directions, idle plus eight walk frames |
| `assets/buildings` | Four shops, roof on or off, day or evening |
| `fonts` | Mochiy Pop One and M PLUS Rounded 1c (Latin), under the SIL Open Font License |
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

`Object.keys(Town.A)` lists every asset id, and each entry has its footprint in tiles (`w`, `d`). In a page, load `chibi.js`, `room.js`, `building.js`, `town.js` and `world.js` in that order and use the global `Town`. In Node, also `require('./src/world.js')` to add the homes and landscapes, `./src/sacred.js` for the heritage quarter and `./src/land.js` for the real estate assets.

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
node tools/export-inside.js assets/inside
node tools/export-build.js assets/build
node tools/export-icons.js assets/icons
```

## Drawing rules

- Isometric 2:1, one floor tile is 140 x 70 units.
- Characters sit on a 200 x 280 canvas with their feet at (100, 256).
- Ink is `#4b3832` with rounded lines, flat fills and one shade plane on the left.
