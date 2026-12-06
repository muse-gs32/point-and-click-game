// Story and puzzles for The Last Light of Gullrock.
//
// Wren, apprentice to the Gullrock keeper, is alone on the rock when the
// storm rolls in early and the lamp is dark. The evening ferry is feeling
// its way home through the murk. Every puzzle is solved from the story:
// the gull knows where the spare key lives, the cat is asleep on the one
// rug that matters, and the lamp wants oil, winding, an open shutter and
// a match — in an order the logbook spells out. NPCs remember what you did.

export const ITEMS = {
  key: { name: 'Brass key', examine: 'The spare cottage key. Cold, heavy, and faintly smelling of geraniums.' },
  rope: { name: 'Coil of rope', examine: 'Good hemp rope from the supply crate. Smells of tar and somebody else\'s planning.' },
  matches: { name: 'Matches', examine: 'A box of keeper\'s matches. The striker strip is worn smooth in the middle.' },
  oil: { name: 'Lamp oil', examine: 'A full flask of lamp oil, corked tight. One flask, one lighting. No pressure.' },
  crank: { name: 'Crank handle', examine: 'The lamp\'s winding crank. Somebody hid it under the rug. Somebody has a cat.' },
};

export function createState() {
  return {
    scene: 'dock',
    inventory: [],
    selected: null,
    // dock
    talkedGull: false, potLifted: false, hasKey: false, hasRope: false, doorOpen: false,
    // cottage
    hasMatches: false, fireLit: false, rugLifted: false, hasCrank: false,
    cupboardOpen: false, hasOil: false, readNote: false, talkedCat: false,
    // lamp room
    oilIn: false, crankOn: false, wound: false, ropeOn: false, shutterOpen: false, lit: false,
    moves: 0,
    startedAt: 0,
  };
}

const has = (s, item) => s.inventory.includes(item);
const say = (who, text) => ({ who, text });
const wren = (text) => say('Wren', text);

// The current objective, shown top-left and used for hints. Stages follow
// the puzzle chain, so the objective never asks for something impossible.
export function objectiveFor(s) {
  if (s.lit) return 'The light is lit. The ferry is safe.';
  if (!s.doorOpen) return 'Get inside the cottage — the lamp gear is kept there.';
  if (!s.hasMatches) return 'Find a way to make fire.';
  if (!s.fireLit) return 'Warm the cottage. Something is asleep on the rug…';
  if (!s.hasCrank) return 'Search where the cat was sleeping.';
  if (!s.hasOil) return 'Fetch lamp oil from the cupboard.';
  if (s.scene !== 'lamp' && !s.oilIn) return 'Climb the tower stairs to the lamp room.';
  if (!s.oilIn) return 'Fill the lamp with oil.';
  if (!s.crankOn) return 'Fit the crank to the winding socket.';
  if (!s.wound) return 'Wind the lamp clockwork.';
  if (!s.shutterOpen) return 'Open the storm shutter over the lens.';
  return 'Light the lamp. Bring the ferry home.';
}

export function hintFor(s) {
  if (!s.doorOpen && !s.hasKey) return 'The old gull has watched this rock for years. Ask him. Or check under things that get watered.';
  if (!s.doorOpen) return 'You have the brass key. Select it, then click the cottage door — or just click the door.';
  if (!s.hasMatches) return 'Keepers keep matches where they can reach them in the dark: the mantelpiece.';
  if (!s.fireLit) return 'Logs are laid in the fireplace. Select the matches and click the fireplace.';
  if (!s.hasCrank) return 'Biscuit moved to the hearth. What was he sleeping on? Click the rug.';
  if (!s.hasOil) return 'The green cupboard is labelled LAMP OIL. It is not subtle. Open it.';
  if (!s.oilIn) return 'Up the tower stairs, then select the oil flask and click the oil lamp.';
  if (!s.crankOn) return 'The crank fits the brass WIND socket beside the lamp.';
  if (!s.wound) return 'Click the fitted crank to wind the clockwork that turns the lens.';
  if (!s.ropeOn) return 'The shutter pulley rope snapped. You brought a coil of rope from the crate, didn\'t you?';
  if (!s.shutterOpen) return 'The rope is on the pulley. Click the pulley and pull.';
  if (!s.lit) return 'Oil in, clockwork wound, shutter open. One match, clicked on the lamp.';
  return 'You did it. Watch the ferry come home.';
}

// interact(state, hotspotId, selectedItem) -> effect the engine plays out:
// { lines, sfx, give, take, goto, win, refused }
export function interact(s, id, selected) {
  s.moves++;
  const use = (item) => selected === item;

  switch (`${s.scene}:${id}`) {
    // ---------- the harbour dock ----------
    case 'dock:gull': {
      if (!s.talkedGull) {
        s.talkedGull = true;
        return { sfx: 'gull', lines: [
          say('Old gull', 'Kree! Keeper\'s gone to the mainland and left the light dark, has he?'),
          wren('He left ME, thank you. The ferry\'s due and the storm came early.'),
          say('Old gull', 'Then you\'ll want inside. Spare key lives under the flowerpot. Always has. I watch everything.'),
          wren('…You could have led with that.'),
        ] };
      }
      if (s.hasKey && !s.doorOpen) return { sfx: 'gull', lines: [say('Old gull', 'Told you. Under the pot. Now the door, apprentice, the door.')] };
      if (s.doorOpen && !s.lit) return { sfx: 'gull', lines: [say('Old gull', 'Still dark up there. The ferry can smell the rocks, girl. Hurry.')] };
      return { sfx: 'gull', lines: [say('Old gull', 'Kree. Fine night for it.')] };
    }
    case 'dock:flowerpot': {
      if (s.hasKey) return { lines: [wren('Geraniums. Resilient little things. The key\'s already in my pocket.')] };
      s.potLifted = true;
      s.hasKey = true;
      return { sfx: 'pickup', give: 'key', lines: [
        wren('Under the flowerpot. Of course.'),
        say('', 'Taken: brass key.'),
      ] };
    }
    case 'dock:crate': {
      if (s.hasRope) return { lines: [wren('Oil, rope, spare wicks — the crate\'s done its part. The rest is up the tower.')] };
      s.hasRope = true;
      return { sfx: 'pickup', give: 'rope', lines: [
        wren('Supply crate. A coil of rope on top — keepers never throw rope away, and neither do I.'),
        say('', 'Taken: coil of rope.'),
      ] };
    }
    case 'dock:door': {
      if (s.doorOpen) return { sfx: 'creak', goto: 'cottage', lines: [wren('In out of the rain.')] };
      if (has(s, 'key')) {
        s.doorOpen = true;
        return { sfx: 'unlock', take: 'key', goto: 'cottage', lines: [
          wren('Brass key, stiff lock… there. In we go, Biscuit, wherever you are.'),
        ] };
      }
      return { sfx: 'denied', refused: true, lines: [
        wren('Locked. The keeper took his key to the mainland. There has to be a spare — there\'s always a spare.'),
      ] };
    }
    case 'dock:rowboat':
      return { lines: [wren('The Patience. She\'s bailed, tied, and going nowhere in this. Neither am I — the light first.')] };
    case 'dock:lantern':
      return { lines: [wren('Harbour lantern\'s lit, at least. One small light doing its best. The big one has to do better.')] };
    case 'dock:lighthouse':
      return { lines: [wren(s.lit
        ? 'There she is. Gullrock light, turning like she never stopped.'
        : 'Gullrock light, dark as a held breath. The lamp room is reached through the cottage stairs.')] };
    case 'dock:ferry':
      return { lines: [wren('The evening ferry, feeling her way in. She steers by our light. Tonight she steers by me.')] };

    // ---------- the keeper's cottage ----------
    case 'cottage:mantel': {
      if (s.hasMatches) return { lines: [wren('Clock says ten to dusk. The candle\'s seen better evenings. So have I.')] };
      s.hasMatches = true;
      return { sfx: 'pickup', give: 'matches', lines: [
        wren('Matches on the mantel, where they always are. Good. Fire first, then everything else.'),
        say('', 'Taken: matches.'),
      ] };
    }
    case 'cottage:fireplace': {
      if (s.fireLit) return { lines: [wren('A proper fire now. Biscuit approves, which is the highest honour this cottage gives.')] };
      if (use('matches') || has(s, 'matches')) {
        s.fireLit = true;
        return { sfx: 'match', lines: [
          wren('Logs laid, kindling dry. One match… catch… there we go.'),
          say('Biscuit', 'Mrrp.'),
          wren('Oh, NOW you move. Straight to the hearth, of course. Wait — what were you sleeping on?'),
        ] };
      }
      return { sfx: 'denied', refused: true, lines: [wren('Logs laid and ready, but no way to light them. Matches. Mantelpiece, probably.')] };
    }
    case 'cottage:cat': {
      if (!s.fireLit) {
        s.talkedCat = true;
        return { sfx: 'cat', lines: [
          wren('Biscuit. Biscuit, I need whatever you\'re lying on.'),
          say('Biscuit', '…'),
          wren('He only moves for warmth or fish. I have neither. Yet.'),
        ] };
      }
      return { sfx: 'cat', lines: [
        say('Biscuit', 'Purr.'),
        wren(s.hasCrank
          ? 'Yes, yes, you were guarding it the whole time. Hero.'
          : 'Warm now, aren\'t you? And the rug is finally unguarded.'),
      ] };
    }
    case 'cottage:rug': {
      if (s.hasCrank) return { lines: [wren('Just a rug again. It has served its mysterious purpose.')] };
      if (!s.fireLit) return { sfx: 'denied', refused: true, lines: [
        wren('There\'s a lump under the rug, but Biscuit is the lump\'s bodyguard and he outweighs my authority.'),
      ] };
      s.rugLifted = true;
      s.hasCrank = true;
      return { sfx: 'pickup', give: 'crank', lines: [
        wren('Under the rug — the lamp\'s winding crank! The keeper hides it from… himself? From the cat?'),
        say('', 'Taken: crank handle.'),
      ] };
    }
    case 'cottage:desk': {
      if (!s.readNote) {
        s.readNote = true;
        return { lines: [
          wren('The keeper\'s note: "Wren — if the storm comes early: oil, wind, shutter, match. In that order. And feed the cat."'),
          wren('Oil, wind, shutter, match. Even his emergencies are tidy.'),
        ] };
      }
      return { lines: [wren('"Oil, wind, shutter, match. And feed the cat." I\'ll feed him after. He\'ll survive the suspense.')] };
    }
    case 'cottage:cupboard': {
      if (!s.cupboardOpen) {
        s.cupboardOpen = true;
        return { sfx: 'creak', lines: [wren('Lamp oil cupboard. Rows of flasks, all labelled in the keeper\'s hand. One will do.')] };
      }
      if (s.hasOil) return { lines: [wren('Plenty of oil left for tomorrow night. Tonight only needs the one flask.')] };
      s.hasOil = true;
      return { sfx: 'pickup', give: 'oil', lines: [
        wren('One full flask. Corked, heavy, exactly enough.'),
        say('', 'Taken: lamp oil.'),
      ] };
    }
    case 'cottage:window':
      return { lines: [wren('Rain on the glass, ferry lights beyond it. She\'s closer than I\'d like.')] };
    case 'cottage:stairs':
      return { sfx: 'creak', goto: 'lamp', lines: [wren('Up the tower. Mind the third step, it bites.')] };

    // ---------- the lamp room ----------
    case 'lamp:lampBase': {
      if (s.lit) return { lines: [wren('Burning steady and bright. That\'s the job. That\'s the whole job, done.')] };
      if (!s.oilIn) {
        if (use('oil') || has(s, 'oil')) {
          s.oilIn = true;
          return { sfx: 'pour', take: 'oil', lines: [
            wren('Oil in, slow and steady, not a drop spilled. The keeper would nod. Once.'),
          ] };
        }
        return { sfx: 'denied', refused: true, lines: [wren('The lamp is dry. It wants oil before anything — the note was very clear.')] };
      }
      if (!s.wound) return { sfx: 'denied', refused: true, lines: [wren('Oil\'s in, but an unwound lamp is a candle in a tower. Wind the clockwork first.')] };
      if (!s.shutterOpen) return { sfx: 'denied', refused: true, lines: [wren('Lit behind a closed shutter helps nobody. Open the shutter, then the match.')] };
      if (use('matches') || has(s, 'matches')) {
        s.lit = true;
        return { sfx: 'beacon', win: true, lines: [
          wren('One match. Steady hand. Catch…'),
          wren('THERE. Gullrock light, lit and turning! Come home, ferry. Come home.'),
        ] };
      }
      return { sfx: 'denied', refused: true, lines: [wren('Everything is ready except a flame. I need the matches from the mantel.')] };
    }
    case 'lamp:crankSocket': {
      if (!s.crankOn) {
        if (use('crank') || has(s, 'crank')) {
          s.crankOn = true;
          return { sfx: 'unlock', take: 'crank', lines: [wren('Crank on the socket. It fits like it was hidden under a rug for this exact moment.')] };
        }
        return { sfx: 'denied', refused: true, lines: [wren('The winding socket, empty. The crank handle lives somewhere in the cottage. Cats were involved.')] };
      }
      if (!s.wound) {
        s.wound = true;
        return { sfx: 'crank', lines: [
          wren('Wind… wind… wind. The clockwork takes the weight. The lens will turn all night now.'),
        ] };
      }
      return { lines: [wren('Fully wound. Any more and I\'d be showing off.')] };
    }
    case 'lamp:pulley': {
      if (s.shutterOpen) return { lines: [wren('Shutter\'s up and lashed. The storm can look, but it can\'t touch.')] };
      if (!s.ropeOn) {
        if (use('rope') || has(s, 'rope')) {
          s.ropeOn = true;
          return { sfx: 'rope', take: 'rope', lines: [
            wren('The pulley rope snapped clean through. Good thing somebody brought a coil from the crate. Reeve it through… tied.'),
          ] };
        }
        return { sfx: 'denied', refused: true, lines: [
          wren('The shutter pulley rope has snapped. I need rope — there was a coil on the supply crate by the dock.'),
        ] };
      }
      s.shutterOpen = true;
      return { sfx: 'creak', lines: [
        wren('Heave! …The shutter grinds up. Glass, lens, and the whole grey sea beyond. Now the match.'),
      ] };
    }
    case 'lamp:lens':
      return { lines: [wren(s.lit
        ? 'The great lens, turning the flame into a road across the water.'
        : 'The great lens. A hundred prisms waiting for one small flame to multiply.')] };
    case 'lamp:logbook':
      return { lines: [
        wren('Logbook, last entry: "Wind NW, sea rising. Apprentice capable. Leaving her the rock."'),
        wren('…Capable. Right. Let\'s prove the old man right.'),
      ] };
    case 'lamp:gallery':
      return { lines: [wren('Through the gallery glass: the ferry, the rocks, and not much between them. Not yet.')] };
    case 'lamp:hatch':
      return { sfx: 'creak', goto: 'cottage', lines: [wren('Down to the cottage. Third step. Mind it.')] };

    default:
      return { lines: [wren('Nothing to do there.')] };
  }
}

// Using an item on the wrong hotspot still gets a story answer, not silence.
export function wrongUseLine(item, label) {
  const lines = {
    key: `The brass key doesn't fit the ${label.toLowerCase()}. Keys are particular that way.`,
    rope: `Tying rope to the ${label.toLowerCase()} solves nothing I can see.`,
    matches: `I am not setting fire to the ${label.toLowerCase()}. The keeper would write it in the logbook.`,
    oil: `Lamp oil on the ${label.toLowerCase()}? No. It goes in the lamp, or nowhere.`,
    crank: `The crank doesn't belong on the ${label.toLowerCase()}. It belongs on the winding socket.`,
  };
  return lines[item] || 'That doesn\'t work.';
}
