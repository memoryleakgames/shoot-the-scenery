# Shoot the Scenery

- `game.js` runs everything: toys, shots, targets, menus and saving. `PLACES` lists the four places. The Western town is built in `game.js`; the others are in `yard.js`, `city.js` and `space.js` (`FINDS`, `NAMES`, `build`, `step`).
- A target is a flat cutout made by `cut()`. Its traced outline in `shapes.js` is both its shape and its hitbox, and holes are real: shots pass through them.
- Never name a property of a cutout `t`: `moveCut` adds time to it every step.
- `timber.js` is everything built from boards. `blast.js` is fire, smoke and explosions. `air.js` is haze and shadows; every place needs its own `air` settings. There is no physics library.
- `reach` in `PLACES` is how far a player can turn. Every target must sit inside it.
- No single target may clear a whole place, and every place needs plenty of small far targets for the sniper.
- Sounds are cut from real CC0 recordings into `snd/toys.mp3` and `clips.js` (`sound.js` plays them). Never make sounds from scratch in code.
- `js/` holds copies of the studio helpers. Change the originals in the site repo first.
- Save key: `ml.scenery.save`. Damage is not saved, only finds and settings.
- Characters are original parodies. Keep it that way.
- Must keep working on an iPad Air 2 (iOS 15).
