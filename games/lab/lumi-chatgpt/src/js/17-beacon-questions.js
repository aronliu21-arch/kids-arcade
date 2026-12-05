// Each entry supplies either a correct choice followed by three distractors,
// or an ordered set of tiles. The question screen shuffles both.
const BEACON_QUESTIONS = {
  c2w1: {
    'Tide chart': [
      ['Low tide is at 8:00 a.m. High tide is at 11:00 a.m. When is the water shallowest?', '8:00', '10:30', '11:00', '12:00', 'The shallowest crossings are near low water.'],
      ['The water was 20 cm in the morning, 35 cm at noon, and 52 cm at night. What happened to it?', 'It kept rising', 'It kept falling', 'It stayed level', 'It rose, then fell', 'Each reading is higher than the one before.'],
      ['Water covers the stones at 30 cm. At which level are the stones still above water?', '24 cm', '30 cm', '36 cm', '42 cm', '24 cm is below the point where the stones vanish.'],
      ['The tide rose from 12 cm to 27 cm. How much did it rise?', '15 cm', '12 cm', '27 cm', '39 cm', '27 minus 12 is 15.'],
      ['A boat needs water at least 40 cm deep. Which dock is deep enough?', 'Dock C: 44 cm', 'Dock A: 30 cm', 'Dock B: 38 cm', 'Dock D: 22 cm', 'Only 44 cm is at least 40 cm.'],
    ],
    'Water test': [
      ['How could you test if a cloth catches mud from muddy water?', 'Pour one cup through cloth', 'Add more mud', 'Shake all four cups', 'Move the cups to sunlight', 'The cloth is the change you are testing.'],
      ['Pour the same cup of water into a wide tray and a narrow tray. In the same sun, which usually dries first?', 'The wide tray', 'The narrow tray', 'Both freeze first', 'Neither can dry', 'The wide tray exposes more water to the air.'],
      ['You stir sand into water and leave it still. Where will most sand end up?', 'At the bottom', 'Above the cup', 'In the air', 'At the surface', 'Sand sinks and settles.'],
      ['Drops form on the outside of a cold jug. Where did that water come from?', 'Water vapor in the air', 'The glass turned to water', 'The table leaked', 'The handle melted', 'Water vapor in the air cools and turns into drops.'],
      ['A cup of salty water dries. What does it leave behind?', 'Salt crystals', 'Fresh ice', 'Wet paper', 'Only air', 'The water evaporates and the salt stays.'],
    ],
    'Marsh tracks': [
      ['A trail shows webbed prints from the water to the reeds. Which visitor is most likely?', 'A duck', 'A rabbit', 'A deer', 'A cat', 'Webbed feet help ducks paddle.'],
      ['A shell lies in a trail of wet slime on a rock. Who probably passed by?', 'A snail', 'An owl', 'A fox', 'A frog', 'Snails leave slime as they glide.'],
      ['There are bite holes in a leaf. Which clue points to a caterpillar?', 'A caterpillar under the same leaf', 'A cloud above the leaf', 'A stone near the pond', 'A feather by the gate', 'Finding a caterpillar on that leaf is a stronger clue than finding something nearby.'],
      ['Where would a green frog be hardest to see?', 'Green reeds beside the pool', 'The middle of a white board', 'The top of a bright red flag', 'An empty bucket in the sun', 'Green reeds offer both cover and camouflage.'],
      ['You see tooth marks on trees by a dam. What other clue suggests a beaver was there?', 'A pile of gnawed branches', 'A pile of feathers', 'A ring of shells', 'Rabbit pellets on a hill', 'Fresh gnawed branches connect the tooth marks to dam building.'],
    ],
    'Boardwalk fixes': [
      ['One plank rocks underfoot. What should Wick do before anyone crosses?', 'Block the path and mark the loose plank', 'Make everyone run faster', 'Hide it under leaves', 'Jump on it to flatten it', 'A visible barrier prevents the next traveler from stepping on it.'],
      ['You stand 4 m from a plank. Which rope is long enough to reach it?', 'Only the 5 m rope', 'Only the 2 m rope', 'Both ropes', 'Neither rope', 'The rope must reach at least 4 m.'],
      ['Wick wants people on both sides of the river to read a sign. Where should he write the message?', 'On both sides of the sign', 'Under the post', 'On the edge', 'Only on the far face', 'Each bank sees a different face.'],
      ['The crew has three spare bolts and needs one at each end of two planks. What is missing?', 'One bolt', 'Two bolts', 'One plank', 'Nothing', 'Two planks need four bolts in total.'],
      ['The bridge takes 3 minutes. The raft takes 2 minutes plus a 5-minute wait. Which gets you across sooner?', 'The bridge', 'The raft', 'They tie', 'Neither crosses', 'The raft takes 7 minutes including the wait.'],
    ],
    'Sequence tiles': [
      ['Put the readings in time order. Start in the morning.', ['Dawn: 12 cm', 'Noon: 32 cm', 'Dusk: 19 cm']],
      ['Build the rain cycle starting with water in the marsh.', ['Water turns to vapor', 'Vapor cools into clouds', 'Rain falls']],
      ['Open the crossing safely. Arrange the steps.', ['Mark the damaged plank', 'Replace and test it', 'Remove the warning']],
      ['Follow the sunrise route: step onto the deck, cross the water, then visit the beacon.', ['Dock', 'Footbridge', 'Beacon']],
      ['Arrange these frog life stages from earliest to latest.', ['Egg', 'Tadpole', 'Froglet', 'Adult frog']],
    ],
  },
  c2w2: {
    'Meaning in context': [
      ['“A brittle twig snapped as Wick stepped on it.” What does brittle mean here?', 'Easy to break', 'Very heavy', 'Hard to see', 'Able to bend far', 'The twig breaks instead of bending.'],
      ['“The elusive moth vanished whenever we got close.” Which phrase fits elusive?', 'Hard to catch or find', 'Loud enough to hear', 'Easy to carry', 'Too sleepy to move', 'The moth keeps escaping attention.'],
      ['“The treetops sheltered us from the rain.” What does sheltered mean?', 'Protected us', 'Chased us', 'Tripped us', 'Woke us', 'A shelter gives protection.'],
      ['“The mark on the path was faint, so we leaned close.” What does faint mean here?', 'Hard to see', 'Noisy', 'Very hot', 'Permanently shut', 'They leaned close because its markings were weak.'],
      ['“The owl descended from the treetop to the path.” Which way did it move?', 'Downward', 'Upward', 'In circles', 'Backward only', 'Descend means move down.'],
    ],
    'Sign repair': [
      ['Choose the missing word: “Please speak ___ so the nesting birds can rest.”', 'quietly', 'quiets', 'quieter birds', 'quietest', 'Quietly describes how to speak.'],
      ['Choose the missing word for a warning: “___ the loose bridge. Use the lower path.”', 'Avoid', 'Admire', 'Invite', 'Collect', 'Avoid tells hikers to stay away.'],
      ['Which sign tells you both where to turn and which way to go?', 'Turn left at the silver stump', 'The trail is lovely', 'Keep your boots dry', 'Wick was here', 'Left is the direction and the stump is the landmark.'],
      ['Which sentence correctly tells two hikers what to carry?', 'Each hiker needs a lantern.', 'Each hiker need a lantern.', 'Each hikers needs a lantern.', 'Each hiker needing a lantern.', 'Each hiker is singular, so use needs.'],
      ['Which sign asks you to do something?', 'Please return the lantern.', 'Where did it go?', 'Who took it?', 'When did it fall?', 'The word please introduces the request.'],
    ],
    'Story clues': [
      ['Mara offers Wick a rope after he slips. Why does she offer it?', 'She wants to help', 'She broke the rope', 'She wants him to fall', 'She has never seen a rope', 'Offering a rope after a slip is an attempt to help.'],
      ['“The map was clean, but their boots were caked with mud.” What got dirty?', 'The boots', 'The map', 'Both', 'Neither', 'The mud is on their boots.'],
      ['Wick thought the trees were whispering until he saw the wind chimes. What probably made the sound?', 'The chimes', 'A lantern', 'The dirt path', 'The closed gate', 'Seeing the chimes resolves the mystery.'],
      ['“I’ll check upstairs,” said Mara. In the next sentence, “she climbed the ladder.” Who climbed?', 'Mara', 'Wick', 'An unnamed guard', 'A moth', 'She refers to Mara, the speaker.'],
      ['Mara says, “Take my scarf. I packed two.” Why can she spare one?', 'She has an extra', 'She has no scarf', 'The scarf is broken', 'Both are stuck', 'Having two leaves one to lend.'],
    ],
    'Picture words': [
      ['Which line compares the path to something else?', 'The path curled like a ribbon', 'The path turned twice', 'The path was narrow', 'The path ended here', 'A simile compares things using a word such as like.'],
      ['“The branches waved hello.” What human action does the writer give the branches?', 'Waving hello', 'Building a bridge', 'Knocking down a wall', 'Clapping twice', 'The branches move as if greeting the traveler.'],
      ['Which word best captures the sound of dry leaves under boots?', 'Crunch', 'Gleam', 'Float', 'Whirl', 'Crunch suggests a crisp breaking sound.'],
      ['In “moonlit moth,” both words start with the same sound. Which pair also starts with a matching sound?', 'Silver stream', 'Quiet grove', 'Wet tree', 'Blue flower', 'Silver and stream start with the same s sound.'],
      ['Which detail most clearly helps you imagine a smell?', 'Peppery sap hung in the air', 'Roots crossed a pale rock', 'The bridge had nine planks', 'The gate pointed north', 'Peppery sap describes the scent.'],
    ],
    'Story tiles': [
      ['Arrange the directions into a route that ends at the lookout.', ['Leave the cabin', 'Cross the footbridge', 'Climb to the lookout']],
      ['Put the words in order to make a complete sentence.', ['The moon', 'rose', 'above the canopy.']],
      ['Arrange these moments so the problem is solved last.', ['The lantern went out', 'Mara found a dry wick', 'The path lit up again']],
      ['Order these plant descriptions from the base of the tree to the top.', ['Buried roots', 'Rough trunk', 'Leafy crown']],
      ['Arrange the clues into the order Wick could discover the truth.', ['He hears a scratch', 'He follows the noise', 'He finds a squirrel']],
    ],
  },
  c2w4: {
    'Rail timetable': [
      ['The supply cart leaves at 10:15 and takes 25 minutes. When does it arrive?', '10:40', '10:25', '10:30', '11:05', 'Add 25 minutes to 10:15.'],
      ['Two carts leave at 9:10 and 9:40. How long apart are they?', '30 minutes', '20 minutes', '40 minutes', '50 minutes', '9:40 is 30 minutes after 9:10.'],
      ['You get to the station at 2:36. Carts leave at 2:30, 2:35, and 2:50. Which one can you catch?', '2:50', '2:30', '2:35', 'None', '2:50 is the first departure after arrival.'],
      ['A delivery must arrive by noon. Which cart should you take?', '11:35 plus 20 minutes', '11:40 plus 30 minutes', '11:50 plus 15 minutes', '12:05 plus 10 minutes', 'Only that cart arrives by noon, at 11:55.'],
      ['The first cart leaves at 3:00. Another leaves every 15 minutes. Which time is on the schedule?', '3:45', '3:20', '3:35', '3:50', 'The departures are 3:00, 3:15, 3:30 and 3:45.'],
    ],
    'Machine diagnosis': [
      ['The belt spins but the wheel does not touch it. What should the engineer check first?', 'Whether the belt is on the wheel', 'The paint on the cart', 'The height of the door', 'The label on the lantern', 'The belt cannot turn a wheel it does not touch.'],
      ['The same lamp works with one battery but not another. What probably needs replacing?', 'The second battery is drained', 'The bulb is broken', 'The wires were cut', 'The room is too bright', 'The battery was the only part swapped.'],
      ['A pebble gets stuck between two gears. Why do the gears stop?', 'The teeth cannot pass the pebble', 'The gears became lighter', 'The pebble made more fuel', 'The wheels grew taller', 'The pebble jams the point where the teeth meet.'],
      ['Two levers are the same. The dry one sticks, but the oiled one moves. How does oil help?', 'Helps the parts slide', 'Makes the iron colder', 'Blocks the hinge', 'Makes the lever shorter', 'Lubrication lets the parts slide more easily.'],
      ['A cart pulls to the right. On inspection, only the right wheel is rubbing. What should the mechanic try?', 'Free the rubbing wheel', 'Paint the left wheel', 'Add passengers', 'Remove the brakes forever', 'Fix the observed source of drag first.'],
    ],
    'Load limits': [
      ['A cart carries at most 30 kg. It already holds 18 kg. Which crate fits?', '11 kg', '13 kg', '15 kg', '18 kg', '18 plus 11 is within the limit.'],
      ['Three 7 kg ore bags share a cart. How heavy is the load?', '21 kg', '14 kg', '24 kg', '10 kg', 'Three times seven is twenty-one.'],
      ['The platform allows 40 kg. You have a 17 kg crate and a 24 kg crate. What should you do?', 'Make two trips', 'Carry both now', 'Add a third crate', 'Ignore the sign', 'Together the crates weigh 41 kg.'],
      ['Six equal crates weigh 36 kg total. What does each crate weigh?', '6 kg', '5 kg', '7 kg', '9 kg', '36 divided by 6 is 6.'],
      ['You need 28 bolts. Each box holds 8. How many boxes do you need at least?', '4 kits', '3 kits', '5 kits', '2 kits', 'Three kits give 24, so take one more.'],
    ],
    'Workshop patterns': [
      ['Switches flash Red, Red, Blue, Red, Red, Blue. What flashes next?', 'Red', 'Blue', 'Green', 'Neither', 'The repeating block starts with red.'],
      ['Four teeth turn past a mark each beat. Counts are 4, 8, 12, 16. What is next?', '20', '18', '22', '24', 'Add four each beat.'],
      ['A gear turns clockwise and touches a second gear directly. Which way does the second turn?', 'Counterclockwise', 'Clockwise', 'Straight up', 'It cannot ever turn', 'Meshed gears rotate in opposite directions.'],
      ['The code swaps the ends of 281 while leaving the middle. What is the result?', '182', '812', '218', '128', 'Swap the 2 and the 1, leaving 8 in the center.'],
      ['On the belt, every second crate gets a stripe. Crates 2, 4 and 6 are striped. Which comes next?', '8', '7', '9', '10', 'The stripes appear on even positions.'],
    ],
    'Control panel tiles': [
      ['Place the delivery stops from earliest to latest.', ['Basin 9:20', 'Foundry 9:45', 'Lift 10:05']],
      ['Assemble this simple belt drive in order.', ['Fit both wheels', 'Loop the belt around them', 'Test the drive']],
      ['Arrange the steps for a safe machine inspection.', ['Turn power off', 'Check for the jam', 'Clear it and test']],
      ['Put the code in order using “double, then add one” starting at 2.', ['Start: 2', 'Double: 4', 'Add one: 5']],
      ['Complete the cargo procedure in order.', ['Weigh the crate', 'Check the limit', 'Load the cart']],
    ],
  },
  c2w5: {
    'Compass bearings': [
      ['Facing north, you turn right at a cliff sign. Which way are you facing?', 'East', 'West', 'South', 'North', 'East is to your right when you face north.'],
      ['A balloon drifts west. To go back to where it started, which way must a pilot steer?', 'East', 'North', 'West', 'South', 'East is the opposite of west.'],
      ['You face east, then turn left. The next sign points uphill directly ahead. Which direction is uphill?', 'North', 'South', 'East', 'West', 'Left from east faces north.'],
      ['Mara walks south to the lighthouse. Which way does she walk to go back?', 'North', 'South', 'East', 'West', 'She returns in the opposite direction.'],
      ['The map puts the lift one square north and one square east of you. Which route works?', 'North, then east', 'South, then east', 'North, then west', 'West, then south', 'Both moves must point toward the lift.'],
    ],
    'Altitude and weather': [
      ['Lightning starts near the bridge. Where is the safest place to shelter?', 'An enclosed station', 'The tallest tree', 'A wire railing', 'The middle of the exposed bridge', 'An enclosed building is the safer choice.'],
      ['Fog blocks your view farther down the stairs. Which sign is most helpful?', 'A bright marker at each turn', 'A tiny mark on the far cliff', 'A dark sign in the fog', 'A flag below the last stair only', 'Nearby markers help travelers follow the route one turn at a time.'],
      ['Cloud Base is 180 m high and the summit is 310 m. How much higher is the summit?', '130 m', '120 m', '150 m', '490 m', '310 minus 180 is 130.'],
      ['A ribbon blows toward the south. Where is the wind coming from?', 'North', 'South', 'East', 'West', 'Wind comes from the direction opposite the way the ribbon streams.'],
      ['The steps are covered in ice. What helps boots grip the steps?', 'Ice cleats', 'Slick shoe covers', 'Silk socks', 'A paper map', 'Cleats add traction on ice.'],
    ],
    'Map legend': [
      ['The map key says △ is a summit and ◇ is a lookout. Which mark should you head for to reach a summit?', '△', '◇', '○', '□', 'The triangle represents a summit.'],
      ['A cliff map shows a dotted line for a footpath and a solid line for a rope lift. Which line takes you by lift?', 'The solid line', 'The dotted line', 'The map border', 'The compass arrow', 'The legend assigns the solid line to the lift.'],
      ['If one grid square equals 100 m, how far is a three-square straight walk?', '300 m', '30 m', '103 m', '400 m', 'Three squares at 100 m each give 300 m.'],
      ['On a map, close contour lines show a steep hill. The lines are closer on the east side. Which side is steeper?', 'The east slope', 'The west slope', 'They are identical', 'The lines show only the wind', 'Close contour lines mean elevation changes over less ground.'],
      ['A warning flag means a path is closed. Route A has a flag and Route B does not. Which route is open?', 'Route B', 'Route A', 'Both routes', 'Neither route', 'Route B has no closure flag.'],
    ],
    'Route decisions': [
      ['The lower trail takes 6 minutes and the lift takes 2 minutes after a wait of 7. Which is faster?', 'The lower trail', 'The lift', 'They tie', 'There is no route', 'The lift takes nine minutes counting the wait.'],
      ['The lift stops at A, B, C, D in order. You get on at A and need the stop just before D. Where do you step off?', 'C', 'D', 'A', 'B', 'C is immediately before D.'],
      ['One path ends at a locked gate. The other reaches the lookout and has a bridge back. Which route lets you get there and back?', 'The lookout path', 'The locked path', 'Both paths', 'Neither path', 'The return bridge provides the route back.'],
      ['A marker means “turn right after the lantern.” Where do you turn?', 'After you pass the lantern', 'Before the lantern', 'At the start gate', 'At every corner', 'After tells you to pass the landmark first.'],
      ['The short bridge is closed. Signs show another route to the tower. Which way should you go?', 'The signed detour', 'The closed bridge', 'The cliff edge', 'An unmarked drop', 'The detour is the open mapped route.'],
    ],
    'Expedition tiles': [
      ['Climb through these stations from the lowest elevation to the highest.', ['Lift 80 m', 'Shelter 160 m', 'Lookout 240 m', 'Tower 315 m']],
      ['Prepare for the crossing and get back under cover.', ['Check the wind', 'Cross the bridge', 'Enter the shelter']],
      ['The map shows the gate first, the hut next, and the lift last. Put them in order.', ['Gate', 'Hut', 'Lift']],
      ['Order north, east, south and west as a compass turns clockwise from north.', ['North', 'East', 'South', 'West']],
      ['The trail goes from campsite to ridge to summit, then finishes at the observatory.', ['Camp', 'Ridge', 'Summit', 'Observatory']],
    ],
  },
  c2w3: {
    'Lens tests': [
      ['One lens makes a sharp dot while another makes a blurry ring. Which is better for pointing at one mark?', 'The sharp-dot lens', 'The blurry-ring lens', 'Neither can pass light', 'Both are equally precise', 'A smaller sharp spot marks the target more precisely.'],
      ['Wick turns a filter until the glare fades. What should he write down so he can do it again?', 'The angle of the filter', 'The color of his boots', 'The table’s name', 'The day he bought the lamp', 'The angle is the change that reduced glare.'],
      ['Wick tests two lenses made from different materials. What should he keep the same in both tests?', 'The lamp and its distance', 'The lens material', 'The name on each lens', 'Nothing', 'Change only the material so comparisons are fair.'],
      ['Which object would bounce a beam of light toward a target?', 'A flat mirror', 'A wool mitten', 'A rough sponge', 'A paper bag', 'A smooth mirror reflects the beam in a defined direction.'],
      ['A magnifier makes a tiny symbol appear larger. What stayed the same?', 'The symbol’s actual size', 'How big it looks', 'The size of its shadow', 'The distance to your eye', 'Magnification changes how large it appears.'],
    ],
    'Star log': [
      ['You think a star appears in the same spot each night. What should you record to check?', 'Where it is near a landmark', 'The weight of your pencil', 'The thickness of your boots', 'The name of the wind', 'A fixed landmark provides a consistent reference.'],
      ['A star was visible on nights 1 and 3, but clouds covered the sky on night 2. What can you conclude about night 2?', 'The clouds stopped you from seeing it', 'The star definitely vanished', 'The star fell into the sea', 'Night 2 had no stars anywhere', 'Clouds block the observation.'],
      ['Your log says a light flashes at 9:03, 9:06 and 9:09. When would you look for the next flash?', '9:12', '9:10', '9:15', '9:19', 'The recorded interval is three minutes.'],
      ['Wick walks behind a wall and loses sight of a lamp. When he steps back, it is still on. What changed?', 'His view of the lamp', 'The lamp’s fuel', 'The lamp’s color', 'The time on the clock', 'The wall blocked his view.'],
      ['Mara sketches five stars at 8:00 and all five look a little farther west at 9:00. What did she record?', 'Where the stars seemed to move', 'A new color for each star', 'The stars turning into birds', 'A change in their number', 'The count stays fixed while their positions on the sketch shift.'],
    ],
    'Fair comparisons': [
      ['One Lumi carries a lamp uphill and another downhill. To compare how fast they can carry it, what would make the test fairer?', 'Have both follow the same route', 'Give one a heavier lamp', 'Start one later', 'Keep one in the dark', 'Matching the route removes a difference between the trials.'],
      ['A single test gave a surprising result. What should Wick do before trusting it?', 'Repeat it under the same conditions', 'Throw away all notes', 'Change every part at once', 'Guess the next result', 'A repeat checks whether the result was consistent.'],
      ['Lamp A lasts 18 minutes, B lasts 23 and C lasts 20. Which lasts longest?', 'B', 'A', 'C', 'They tie', '23 minutes is the greatest duration.'],
      ['The crew wants to test whether wind affects a lantern. Which test changes only the wind?', 'The same lantern in still air and moving air', 'Two different lanterns in different rooms', 'Two lamps with different fuel', 'A wet and a dry lantern outdoors in different wind', 'Wind is the only intended difference.'],
      ['Wick’s test gives a different result from his guess. What should he write in his log?', 'The measured result', 'Only his original guess', 'A number made up later', 'No result at all', 'A useful log records what happened.'],
    ],
    'Relay logic': [
      ['A sends a signal to B. B then sends one to C. What happens after A sends its signal?', 'B lights C', 'C lights A before B', 'A switches off C', 'Nothing follows A', 'Once B is lit, its signal goes to C.'],
      ['Two switches must both be on. The left switch is on and the right is off. What will finish the circuit?', 'Turn on the right switch', 'Turn off the left switch', 'Leave both as they are', 'Turn both off', 'The left is already on, so switch on the right.'],
      ['A response needs two short flashes and one long flash at the end. Which message matches?', 'Short, short, long', 'Long, short, short', 'Short, long, short', 'Long, long, short', 'The two short flashes must come first.'],
      ['A blue lens may be used only after a clear lens. Which pair is allowed?', 'Clear, then blue', 'Blue, then clear', 'Blue, then blue', 'Blue alone', 'The rule says the clear lens must go first.'],
      ['Three lamp teams each send two signals. How many signals reach the tower?', '6', '3', '5', '8', 'Three groups of two make six.'],
    ],
    'Observatory tiles': [
      ['Set the observatory up in order.', ['Open the shutter', 'Point the telescope', 'Record what you see']],
      ['Connect the relay from its source to the village.', ['Great Lantern', 'Beacon relay', 'Hearthome lamps']],
      ['Put Wick’s investigation in order.', ['Notice the missing signal', 'Test the relay', 'Log the result']],
      ['Put the moon phases in order. Start with the new moon.', ['New moon', 'First quarter', 'Full moon', 'Last quarter']],
      ['Send the final code in order: one flash, three flashes, then two flashes.', ['•', '•••', '••']],
    ],
  },
};

function nextBeaconQuestion(world, seen) {
  const bank = BEACON_QUESTIONS[world];
  const pool = Object.entries(bank).flatMap(([style, rows], group) =>
    rows.map((row, i) => ({ id: `beacon-${world}-${group}-${i}`, style, row })));
  let available = pool.filter(({ id }) => !seen[id]);
  if (!available.length) {
    pool.forEach(({ id }) => delete seen[id]);
    available = pool;
  }
  const { id, style, row: [q, answer, ...rest] } =
    available[Math.floor(Math.random() * available.length)];
  seen[id] = 1;
  if (Array.isArray(answer)) {
    const distractors = rest[0];
    const items = shuffleCamp([...answer, ...(distractors || [])]);
    return { id, style: distractors ? 'Choose the evidence' : style, q, type: 'order',
      unordered: !!distractors, items, correct: answer.map(tile => items.indexOf(tile)),
      why: answer.join(distractors ? ' · ' : ' → ') };
  }
  const [a, b, c, why] = rest;
  const choices = shuffleCamp([answer, a, b, c]);
  return { id, style, q, type: 'mc', choices, answer: choices.indexOf(answer), why };
}

// Five more challenges in every group. Existing question IDs stay stable.
const EXTRA_BEACON_QUESTIONS = {
  c2w1: [
    [
      ['The tide at 6:00 is 22 cm, at 7:00 is 38 cm and at 8:00 is 44 cm. Between which readings did it rise most?', '6:00 to 7:00', '7:00 to 8:00', 'It rose equally in both', 'The gauge shows a fall', 'The first rise is 16 cm, compared with 6 cm.'],
      ['The repair takes 30 minutes. The water is low enough from 9:05 to 9:25. Is there enough time?', 'No, the window lasts 20 minutes', 'Yes, it lasts 30 minutes', 'Yes, it lasts 45 minutes', 'No, it lasts 5 minutes', 'Subtract 9:05 from 9:25.'],
      ['A flood line is marked at 65 cm. Which reading is 5 cm above it?', '70 cm', '60 cm', '65 cm', '75 cm', '65 plus 5 is 70.'],
      ['Sunday’s highest tide is 67 cm. Monday’s highest is 78 cm. Which reaches a shelf 75 cm high?', 'Monday only', 'Sunday only', 'Both', 'Neither', 'Only 78 cm reaches the shelf.'],
      ['Three readings come in as 36, 30 and 24 cm. If the same trend continues, which reading is next?', '18 cm', '20 cm', '23 cm', '28 cm', 'The gauge falls by 6 cm each time.'],
    ],
    [
      ['Which tool tells you how much water is in a cup?', 'A marked measuring jug', 'A compass', 'A magnifier', 'A stopwatch', 'Jug marks show volume.'],
      ['Wick mixes warm water and ice. What happens to the ice while it warms?', 'It melts into liquid water', 'It becomes salt', 'It stays frozen no matter what', 'It turns into sand', 'Adding heat can melt solid ice.'],
      ['Oil forms a layer above water in a jar. How should Wick collect just that top layer?', 'Skim the top carefully', 'Stir the jar fast', 'Scoop only from the bottom', 'Add gravel', 'Skimming takes the layer at the surface.'],
      ['To compare two filters, which should be the same for both tests?', 'How muddy the starting water is', 'The filter material', 'The filter name', 'The result', 'Use the same muddy mixture so only the filter changes.'],
      ['What is the best way to compare how fast two cloth filters drip?', 'Count drops in the same time span', 'Use a different cup each time', 'Compare the cloth colors', 'Measure only the water left in one cup', 'Equal timing makes the rates comparable.'],
    ],
    [
      ['You find a dragonfly’s empty shell on a reed. What shows the dragonfly came out of it?', 'The casing is split along its back', 'The reed grew taller', 'The mud is wet', 'A fish swam past', 'A split casing can be left when an adult emerges.'],
      ['Two sets of prints cross. One flattens the edge of the other set. Which was made later?', 'The set that flattened the edge', 'The set with the flattened edge', 'They must be the same age', 'The largest tracks always come last', 'The later print disturbs the earlier print.'],
      ['Small pawprints run from a gap in the fence to a tunnel. What would help see if the same animal returns tonight?', 'A motion camera by the tunnel', 'A mirror in the kitchen', 'A bell on the far shore', 'A map of another marsh', 'Aim the camera where the tracks lead.'],
      ['Wick finds a black feather under some leaves. Which statement is something he saw for sure?', 'There is a feather under the leaves', 'An eagle built the pile', 'A bird visits every hour', 'The feather proves a storm is coming', 'The feather is observed directly. Its story is still uncertain.'],
      ['A group of frogs goes quiet as a heron lands. Which idea is worth testing?', 'They go quiet when a predator is near', 'They can never call again', 'All frogs are asleep', 'Herons turn water to ice', 'Compare calling with and without a nearby predator.'],
    ],
    [
      ['Two boards lie end to end across a 4 m gap. One board is 1.5 m. How long must the other be just to span the gap?', '2.5 m', '1.5 m', '3.5 m', '5.5 m', '4 minus 1.5 is 2.5.'],
      ['A raft drops on the left when a heavy pack is set there. What best balances the load?', 'Move the pack toward the center', 'Add another pack to the left', 'Stand on the left edge', 'Push the raft farther out', 'Moving weight toward the center reduces the tilt.'],
      ['People keep missing a short bridge because the sign is behind a tree. What change solves that problem?', 'Put the sign where the paths split', 'Make the hidden sign darker', 'Remove all directions', 'Put it underneath the bridge', 'Travelers need the sign before they choose a path.'],
      ['The repair kit needs a hammer, rope and gloves. Mara already packed rope and gloves. What is missing?', 'Hammer', 'Rope', 'Gloves', 'All three', 'The hammer is the only unpacked item.'],
      ['One person crosses the bridge each minute. Five people are waiting. How long will all five take?', '5 minutes', '1 minute', '4 minutes', '10 minutes', 'Each of five people needs one minute.'],
    ],
    [
      ['Which two clues support a duck sighting? Choose both.', ['Webbed prints', 'A duck feather'], ['Rabbit pellets', 'A snapped twig']],
      ['Follow the maintenance notice: first the lower gate, next the pier lock, last the tower bell.', ['Lower gate', 'Pier lock', 'Tower bell']],
      ['Order the water depths from shallowest to deepest.', ['7 cm', '22 cm', '68 cm']],
      ['A mud print forms before the sun hardens it, and rain erases it later. Order the events.', ['Animal makes print', 'Sun dries the mud', 'Rain erases print']],
      ['Which two observations support a rising tide? Choose both.', ['The waterline moves up a post', 'Dry stones disappear under water'], ['The wind falls quiet', 'The dock rope is blue']],
    ],
  ],
  c2w2: [
    [
      ['“The path was narrow. Two hikers could not walk side by side.” What does narrow mean?', 'Not wide', 'Very loud', 'Very steep', 'Made of leaves', 'There is little room across the passage.'],
      ['“Mara retrieved the fallen sign and put it back.” What did she do first?', 'Got the sign back', 'Buried the sign', 'Painted the trees', 'Snapped the sign in two', 'Retrieve means recover or bring back.'],
      ['“The hikers paused at the fork to deliberate.” What did they do at the fork?', 'Thought carefully about the choice', 'Ran as fast as they could', 'Went to sleep', 'Forgot the trail existed', 'Deliberate means consider a decision carefully.'],
      ['“After the storm, the trail was strewn with twigs.” What does strewn mean?', 'Scattered over', 'Swept clean', 'Cooled down', 'Carved in stone', 'Twigs are scattered across the trail.'],
      ['“Lark was reluctant to climb until she saw the rail.” What does reluctant mean?', 'Unsure about climbing', 'Already at the top', 'Unusually hungry', 'Certain and eager', 'Reluctant means hesitant to do something.'],
    ],
    [
      ['Choose the sign that tells a walker what to do before crossing.', 'Test the rung before climbing.', 'Climbing happened yesterday.', 'The rung is brown.', 'Did you see the rung?', 'An instruction gives the action and its timing.'],
      ['Choose the correct missing word: “Leave the acorns ___ the basket, where they won’t roll away.”', 'inside', 'after', 'unless', 'quickly', 'Inside gives the location in the basket.'],
      ['Which sign tells you exactly which tree to meet at?', 'Meet at the split cedar by the east gate.', 'Meet somewhere over there.', 'Meet beside any tree.', 'Meet where we always meet.', 'The kind of tree and nearby gate identify the meeting place.'],
      ['Which sign clearly warns people about slippery boards?', 'Boards get slippery when wet.', 'Everything is dangerous.', 'The forest is closed forever.', 'Water exists in the canopy.', 'The warning names the surface and when it is slippery.'],
      ['Which word finishes the sign correctly: “No ___ beyond this gate.”', 'bicycles', 'bicycling were', 'bicycle quickly', 'bicycles goes', 'The sign means bicycles must stay on this side of the gate.'],
    ],
    [
      ['Mara takes a quieter path after noticing a bird feeding chicks. What is her likely reason?', 'She wants to leave the birds undisturbed', 'She has forgotten where she lives', 'She dislikes the sound of rain', 'She wants to spill the seed', 'Changing paths avoids getting close to the nest.'],
      ['Wick finds a second knot tied over his own. What can he reasonably conclude?', 'The second knot was tied later', 'Both knots appeared at the same time', 'Nobody touched the rope', 'An owl definitely tied it', 'The upper knot overlaps the earlier one.'],
      ['A trail note says “The route was open until the rain.” What may have caused the change?', 'Rain', 'A dry week', 'A clear sunrise', 'A missing compass', 'Until points to the rain as the turning point.'],
      ['Lark checks her pocket twice before laughing, “It was in my hand!” What was she probably doing?', 'Looking for something she held', 'Putting her hand into a tree', 'Reading the weather', 'Measuring her pocket', 'Her comment explains where the missing object was.'],
      ['Mara tells Wick to keep the spare map “in case we split up.” What problem is she planning for?', 'Each person might need directions alone', 'The map is too shiny', 'The trail is made of maps', 'Neither can read a map', 'Two groups can navigate separately with a spare.'],
    ],
    [
      ['“The night wrapped the grove in velvet.” Which detail is suggested most strongly?', 'Soft, deep darkness', 'Sharp pieces of glass', 'Bright midday sun', 'A crackling fire', 'Velvet suggests a soft, rich darkness.'],
      ['Which line gives the most precise picture of a moving moth?', 'A pale moth zigzagged past the lamp', 'An insect did something', 'A thing passed a place', 'It was out there', 'Zigzagged and pale show how the moth looked and moved.'],
      ['Which word means “shone with a faint light”?', 'Glimmered', 'Sat', 'Rumbled', 'Stayed', 'A glimmer is a brief or faint light.'],
      ['Which phrase suggests that the bridge made a sound?', 'It creaked under the cart', 'It crossed the brook', 'It was painted blue', 'It cast a shadow', 'Creaked names the sound.'],
      ['Which phrase helps you imagine how moss feels?', 'A springy cushion underfoot', 'A far-off blue stripe', 'A bitter smell', 'A single bright click', 'Springy and underfoot describe texture.'],
    ],
    [
      ['Build a complete instruction with these tiles.', ['After the bridge,', 'turn left', 'at the tall cedar.']],
      ['Which two details best show Mara is worried? Choose both.', ['She paces back and forth', 'Her hands tremble'], ['Her jacket is green', 'She carries two maps']],
      ['Order this short letter.', ['Dear Wick,', 'Meet me at the lookout.', 'Your friend, Mara']],
      ['Which two signs warn walkers about wet boards? Choose both.', ['Slippery when wet', 'Wet planks ahead'], ['Lanterns on sale', 'End of the map']],
      ['Assemble the sentence about the canopy.', ['A silver owl', 'waited quietly', 'above the path.']],
    ],
  ],
  c2w4: [
    [
      ['The ore cart takes 18 minutes. It arrives at 4:12. When did it leave?', '3:54', '3:44', '4:00', '4:30', 'Go back 12 minutes to 4:00, then six more.'],
      ['Your route needs six minutes on one cart and nine on the next, with a four-minute wait. What is the total?', '19 minutes', '15 minutes', '21 minutes', '13 minutes', '6 plus 9 plus 4 is 19.'],
      ['The 8:20 train is delayed 12 minutes. An 8:27 shuttle runs on time. Which leaves first?', 'The 8:27 shuttle', 'The delayed train', 'They depart together', 'Neither runs', 'The delayed train now leaves at 8:32.'],
      ['A workshop opens at 7:45 and closes at 8:10. How long is it open?', '25 minutes', '15 minutes', '20 minutes', '35 minutes', 'It is 15 minutes to 8:00, plus 10 more.'],
      ['You want to arrive by 5:20. The trip takes 24 minutes. When must you leave by?', '4:56', '4:48', '5:04', '5:12', 'Subtract 24 minutes from 5:20.'],
    ],
    [
      ['A cart wheel squeaks when it touches the rail. What should you check first?', 'The gap between wheel and rail', 'Lamp oil', 'The cart’s ticket', 'The platform clock', 'The sound starts when the wheel touches the rail.'],
      ['Pressure builds behind a closed valve. Opening it lets air out. What should happen to the pressure in the tank?', 'It drops', 'It definitely doubles', 'It cannot change', 'It becomes mass', 'Air leaving a tank can reduce the pressure inside it.'],
      ['Bolts on one machine keep coming loose. What could you compare to find out why?', 'How much each machine shakes', 'Change the painted numbers', 'Count birds at the door', 'Fill in a blank name tag', 'Vibration may be loosening the bolts.'],
      ['A motor fan is blocked with dust. Why might the machine grow hotter?', 'Less air can carry heat away', 'The dust adds ice', 'The motor stops needing energy', 'Air can never cool machines', 'The fan helps move warm air away.'],
      ['A cart brake works when pulled hard but not when pulled lightly. What could a mechanic measure to understand the difference?', 'The force on the lever', 'The label color', 'The size of the timetable', 'The station name', 'The force applied distinguishes the two trials.'],
    ],
    [
      ['Each bar weighs 4 kg. What is the most bars a 23 kg carrier can lift?', '5', '4', '6', '7', 'Five bars weigh 20 kg. Six weigh 24 kg.'],
      ['An empty carrier is 8 kg and the rail limit is 34 kg including the carrier. What load may you add?', 'Up to 26 kg', 'Up to 34 kg', 'Up to 42 kg', 'Up to 18 kg', 'Subtract the carrier’s 8 kg from the total limit.'],
      ['A 12 kg crate and a 9 kg crate balance a single crate. How heavy is the single crate?', '21 kg', '3 kg', '20 kg', '24 kg', 'Equal sides have equal total mass.'],
      ['Five workers share 45 identical rivets equally. How many does each receive?', '9', '8', '10', '15', '45 divided by five is nine.'],
      ['Wax seals come in packs of six. How many seals remain after opening four packs and using 17?', '7', '5', '9', '13', 'Four packs give 24, and 24 minus 17 is seven.'],
    ],
    [
      ['Switches follow Amber, Blue, Blue, Amber, Blue, Blue. Which is the eighth flash?', 'Blue', 'Amber', 'Both', 'Neither', 'Flashes 7 through 9 repeat Amber, Blue, Blue.'],
      ['A tally grows by one more each time: 1, 3, 6, 10. What comes next?', '15', '11', '12', '16', 'The differences are 2, 3, 4 and then 5.'],
      ['The punch pattern alternates circle, square. What goes in position seven?', 'Circle', 'Square', 'Triangle', 'Both shapes', 'Every odd position is a circle.'],
      ['Three touching gears are in a row: A, B, C. A turns clockwise. Which way does C turn?', 'Clockwise', 'Counterclockwise', 'North', 'It never moves', 'Each gear reverses the direction, so two reversals restore it.'],
      ['In a maintenance code, single digits are swapped with the next higher digit. The code 246 turns into what?', '357', '135', '468', '642', 'Increase 2, 4 and 6 by one.'],
    ],
    [
      ['Put the shutdown steps in order.', ['Stop the motor', 'Wait for the belt to stop', 'Lock the workshop']],
      ['Which two changes could lower the load on an overloaded cart? Choose both.', ['Unload a crate', 'Use a lighter carrier'], ['Add spare bolts', 'Push harder']],
      ['Sort these cargo tags by increasing load.', ['15 kg', '17 kg', '28 kg', '32 kg']],
      ['Build the trip in schedule order.', ['Load at 7:50', 'Depart at 8:05', 'Transfer at 8:20', 'Unload at 8:32']],
      ['Which two observations support the idea that a wheel is rubbing? Choose both.', ['Fresh scuffs on the wheel rim', 'Scraping when the wheel turns'], ['The station clock is slow', 'The cart has a new label']],
    ],
  ],
  c2w5: [
    [
      ['You walk north one square and east two. Which return route ends at the start?', 'West two, then south one', 'West two, then north one', 'East two, then south one', 'South two, then west one', 'Reverse both parts of the outward route.'],
      ['You face south, then turn right. Which way do you face now?', 'West', 'East', 'North', 'South', 'West is to the right of someone facing south.'],
      ['The tower is northwest of the hut. From the tower, in which direction is the hut?', 'Southeast', 'Southwest', 'Northeast', 'Northwest', 'Reverse both north and west.'],
      ['Facing west, turn left twice. Which way are you looking?', 'East', 'West', 'North', 'South', 'Two quarter-turns turn you around.'],
      ['The compass needle’s north end points to the left edge of your map. Where is east on the map?', 'The top edge', 'The bottom edge', 'The left edge', 'The right edge', 'Turn clockwise from the left edge to reach the top.'],
    ],
    [
      ['Ice melts into drops on the sheltered side of the tower. Which observation explains it?', 'The temperature rose above freezing there', 'The rock moved north', 'The tower got taller', 'The wind turned into stone', 'Warmer conditions can melt ice.'],
      ['A valley is at 100 m. A platform is 75 m above it. How high is the platform?', '175 m', '75 m', '125 m', '25 m', 'Add 75 m to 100 m.'],
      ['You see a flag whipping harder than a second flag of the same size. What is likely different?', 'The wind is stronger at the first flag', 'The first flag is displaying rainfall', 'The second flag is under water', 'The first flag cannot move', 'Stronger airflow can make the flag move more vigorously.'],
      ['One route has a dry rail and the other has frost on all the steps. Which detail matters most to safe footing?', 'The frost on the steps', 'The name of the rail maker', 'The color of the sign', 'Whether the sky is blue', 'Frost can make steps slippery.'],
      ['Clouds cover the only visible landmark. What tool can keep telling you which way is north?', 'A compass', 'A ruler', 'A cup', 'An hourglass', 'A compass does not require a visible landmark.'],
    ],
    [
      ['A red X in the map key means bridge out. What should you do at a crossing marked X?', 'Plan a different crossing', 'Assume the bridge is open', 'Wait for the X to turn north', 'Ignore the legend', 'The X warns that the crossing cannot be used.'],
      ['A map shows a water tap as a blue droplet and a shelter as a square. Where can you refill a bottle?', 'The blue droplet', 'The square', 'The title', 'The scale bar', 'The droplet marks water.'],
      ['A 4 cm line represents 800 m. At the same scale, what does 2 cm represent?', '400 m', '200 m', '600 m', '1600 m', 'Half the line represents half the distance.'],
      ['Two maps show different symbols for a lookout. Which key should you use?', 'The key printed on your current map', 'Any key from another map', 'No key is needed', 'Only the nearest street sign', 'Symbols can change between maps.'],
      ['A contour line joins places at the same height. What stays the same when you follow one line?', 'Elevation', 'Time of day', 'Wind direction', 'Trail length', 'A contour joins places at the same elevation.'],
    ],
    [
      ['You must collect a vane at North Pier before visiting the tower. Which route works?', 'Gate → North Pier → Tower', 'Gate → Tower → North Pier', 'North Pier → Gate without visiting Tower', 'Gate → Tower only', 'North Pier has to come before the tower.'],
      ['A lift carries two people per trip. Six people line up. How many fully loaded trips get everyone up?', '3', '2', '4', '6', 'Six people travelling in pairs need three trips.'],
      ['Crossing A closes after noon. Crossing B opens at noon. Which can you use at 9:30 a.m.?', 'A', 'B', 'Neither', 'Both', 'A is open now, and B is closed in the morning.'],
      ['A walker passes the hut, but the guide said to turn before the hut. How should the walker recover?', 'Backtrack and find the turn before the hut', 'Keep going away from the hut', 'Assume the turn is now ahead', 'Climb the nearest cliff', 'Passing the hut means the earlier turn was missed.'],
      ['Three trails to the tower take 8, 11 and 6 minutes. The 6-minute trail is closed. What is the shortest open time?', '8 minutes', '6 minutes', '11 minutes', '19 minutes', 'Compare only the 8- and 11-minute open routes.'],
    ],
    [
      ['Follow the compass ring counterclockwise, starting from east.', ['East', 'North', 'West', 'South']],
      ['Which two stations are higher than 180 m? Choose both.', ['Ridge: 195 m', 'Tower: 260 m'], ['Dock: 25 m', 'Camp: 170 m']],
      ['Assemble a safe route from waiting to reaching shelter.', ['Wait for the gust to pass', 'Cross the open span', 'Enter the hut']],
      ['Follow the sign pointing past the well to the arch, then up to the weather vane.', ['Well', 'Arch', 'Weather vane']],
      ['Which two changes would help travelers follow a foggy detour? Choose both.', ['Mark each turn', 'Put up reflective signs'], ['Remove the compass arrows', 'Hide the detour map']],
    ],
  ],
  c2w3: [
    [
      ['A mirror sends light left of a target. What can the operator adjust without moving the lamp or target?', 'The mirror’s angle', 'The target’s name', 'The lamp’s label', 'The clock on the wall', 'Tilting the mirror changes where the reflection goes.'],
      ['A clear lens and a smoky lens are the same shape. The smoky lens passes less light. What property matters here?', 'How much light the material transmits', 'The lens shape', 'The number of lamps', 'The observer’s shoe size', 'Their shape is matched, but the smoky material reduces the transmitted light.'],
      ['Wick holds a thick card in a light beam. What happens to the light that hits the card?', 'It does not pass through the card', 'It all becomes louder', 'It passes through unchanged', 'It reaches every star', 'The thick card blocks the light from passing through.'],
      ['The same lens gives a sharp image with the screen at 12 cm and a blur at 20 cm. Where should the screen go for a sharp image?', 'At 12 cm', 'At 20 cm', 'Anywhere beyond 20 cm', 'It makes no difference', 'The sharp result was observed at 12 cm.'],
      ['A mirror is dotted with dust. Which comparison tests whether the dust makes the reflected spot dimmer?', 'Compare the same mirror before and after cleaning', 'Replace both the light and mirror', 'Use two different lamp colors', 'Measure only the dusty mirror', 'Cleaning changes the dust while keeping the mirror the same.'],
    ],
    [
      ['Clouds clear for ten minutes during a long watch. What should a careful star log include?', 'When the sky was clear and when it was blocked', 'Only the name of the observer', 'A guess at every hidden star', 'Nothing about the clouds', 'Visibility affects which observations were possible.'],
      ['A light flashes at 7:04, 7:10, 7:16 and 7:22. How long is each gap?', '6 minutes', '4 minutes', '8 minutes', '10 minutes', 'Each time is six minutes after the previous one.'],
      ['Wick wants a second person to find the same star. Which report helps them most?', 'Above the east notch at 9:00', 'It was somewhere bright', 'I was looking generally up', 'It looked like my favorite star', 'A time and a landmark make the observation repeatable.'],
      ['You see more faint stars through the telescope than without it. What does the telescope help you do?', 'The telescope helps reveal faint stars', 'The telescope created those stars', 'The sky gained stars in a second', 'The observer counted only planets', 'A telescope can collect more light than the eye.'],
      ['A point slowly changes position, but a scratch stays on the same part of the telescope view when you turn it. Which is probably on the instrument?', 'The scratch', 'The moving point', 'Both', 'Neither can be seen', 'A scratch on the optics stays fixed to the instrument.'],
    ],
    [
      ['Two lamps use the same fuel, but one starts with twice as much. Can you tell which uses fuel better just by how long they stay lit?', 'No, the starting amounts differ', 'Yes, fuel amount is irrelevant', 'Only if the lamps are blue', 'Yes, two hours always means equal efficiency', 'Match fuel amounts or compare time per unit of fuel.'],
      ['A test light measures 4, 5 and 6 units across three runs. What is the average?', '5', '4', '6', '15', 'The sum is 15, divided by three.'],
      ['One team times a flash with a clock and one estimates silently. How could they make their timing fairer?', 'Give both teams the same timing method', 'Have one team count backward', 'Change the brightness', 'Ask only one team to record a result', 'Matching measurement methods reduces differences unrelated to the flash.'],
      ['Wick flips two switches at once and gets a different result. Can he tell which switch caused it?', 'No, he changed both at once', 'Only the first switch mattered for sure', 'The second switch cannot matter', 'Both switches did exactly the same thing', 'Changing two things at once cannot isolate either effect.'],
      ['A single time in a run looks wrong. Which next step helps?', 'Check the measurement and repeat the run', 'Erase every other result', 'Replace it with a prettier number', 'Stop keeping a log', 'Repeat the measurement and investigate the odd reading.'],
    ],
    [
      ['The beacon rings if either lever is raised. Both are down. What is the smallest change that rings it?', 'Raise one lever', 'Lower one lever', 'Raise both or it cannot ring', 'Do nothing', 'Either raised lever is enough.'],
      ['The message “short, long” means open. “Long, short” means close. A guard hears long, short. What action follows?', 'Close', 'Open', 'Wait forever', 'Ring twice', 'The order of sounds determines the message.'],
      ['The lenses repeat: Clear, Blue, Violet. What color is the fifth lens?', 'Blue', 'Clear', 'Violet', 'None', 'The fourth is Clear and the fifth is Blue.'],
      ['A sends to B. If B fails, the only backup line goes from A directly to C. How can A reach C when B fails?', 'Use the backup line', 'Send only to B', 'Unplug the backup', 'A cannot ever reach C', 'The backup bypasses B.'],
      ['The shutter opens if two sensors say the sky is clear. Two say clear and one says cloudy. What should happen?', 'Open the shutter', 'Leave it closed because all three must agree', 'Switch off every sensor', 'Wait for a fourth sensor', 'Two agreeing sensors meet the threshold.'],
    ],
    [
      ['Which two things should stay the same when testing a new lens material? Choose both.', ['The lamp', 'The lamp’s distance from the lens'], ['The lens material', 'The measured brightness']],
      ['Arrange the flashes for a code of three, one, then four.', ['•••', '•', '••••']],
      ['Set a sighting log in time order.', ['First look at 8:40', 'Cloud break at 9:05', 'Last look at 9:30']],
      ['What two notes help someone find the same star tomorrow? Choose both.', ['The time of the sighting', 'Its position above a landmark'], ['The color of the observer’s gloves', 'Their favorite constellation']],
      ['Rebuild the relay in the order needed to send a final signal.', ['Fit the lens', 'Connect the relay', 'Test the signal', 'Send the opening code']],
    ],
  ],
};
for (const [world, groups] of Object.entries(EXTRA_BEACON_QUESTIONS)) {
  Object.values(BEACON_QUESTIONS[world]).forEach((questions, i) => questions.push(...groups[i]));
}

function beaconGateReady(world) {
  const quest = S.quests[world];
  return quest.kills >= 2 && quest.stations?.[0] && quest.stations?.[1];
}
function beaconGateHint(world) {
  if (beaconGateReady(world)) return `The way is open. Find ${WORLDS[world].boss.name}.`;
  const { kills, stations } = S.quests[world];
  const aligned = Number(!!stations?.[0]) + Number(!!stations?.[1]);
  return `Trail fights: ${Math.min(2, kills)}/2. ${WORLDS[world].console} stations aligned: ${aligned}/2.`;
}
function updateBeaconGate() {
  if (!beaconGateReady(G.world)) return;
  const walls = G.ents.filter(x => x.type === 'wall' && !x.gone);
  if (!walls.length) return;
  walls.forEach(wall => { wall.gone = true; });
  Snd.play('warp');
  toast(`The guardian chamber is open. Find ${WORLDS[G.world].boss.name}!`);
}
async function checkBeaconStation(station) {
  const world = G.world, quest = S.quests[world];
  const aligned = quest.stations ||= {};
  if (S.bosses[world] || aligned[station.id]) {
    toast(`${WORLDS[world].console} ${station.id + 1} is aligned.`);
    return;
  }
  G.busy = true;
  const answer = await askQuestion(world, `${WORLDS[world].console} ${station.id + 1}`);
  if (answer.ok) {
    aligned[station.id] = true;
    Snd.play('level');
    burst((station.x + .5) * TILE - G.cam.x, (station.y + .35) * TILE - G.cam.y, WORLDS[world].crystal, 20);
    toast(`${WORLDS[world].console} aligned!`);
    updateBeaconGate();
    save();
  }
  G.busy = false;
}

// Lucas gets a shorter question and three short choices in each Chapter 2 world.
function lucasBeaconQuestions(world) {
  const numbers = (style, prompt, answer, visual) =>
    [style, prompt, answer, [answer - 1, answer + 2], `The answer is ${answer}.`, visual];
  const list = (style, prompt, rows) => rows.map(([word, answer, a, b]) =>
    [style, prompt(word), answer, [a, b], `${word} → ${answer}`]);
  const sizes = Array.from({ length: 10 }, (_, i) => i + 2);
  const icons = { reeds:'🌿', shells:'🐚', bolts:'🔩', crates:'📦', stars:'⭐', lamps:'🏮' };
  const add = (style, thing) => sizes.map(n => numbers(style, `${n} ${thing} plus 3 more. How many?`, n + 3,
    { kind: 'groups', icon: icons[thing], left: n, right: 3, sign: '+' }));
  const take = (style, thing) => sizes.map(n => numbers(style, `${n + 4} ${thing}. Take away 4. How many?`, n,
    { kind: 'groups', icon: icons[thing], left: n + 4, right: 4, sign: '−' }));
  const nextNumber = (style, step) => sizes.map(n => numbers(style, `${n}, ${n + step}, ${n + 2 * step}. What comes next?`, n + 3 * step, { kind: 'tiles', items: [n, n + step, n + 2 * step, '?'] }));
  const rows = words => words.split('|').map(row => row.split(','));
  const choices = (style, questions) => list(style, q => q, rows(questions));
  if (world === 'c2w1') return [
    ...add('Count the reeds', 'reeds'), ...take('Count the shells', 'shells'),
    ...sizes.map(n => numbers('Read the tide', `The water was ${n}. It rose 2. How high is it?`, n + 2, { kind: 'gauges', items: [n, '?'], arrow: '↑ 2' })),
    ...sizes.map(n => numbers('Read the gauge', `The water was ${n + 3}. It fell 3. How high is it?`, n, { kind: 'gauges', items: [n + 3, '?'], arrow: '↓ 3' })),
    ...choices('At the marsh', 'What can swim?,Duck,Cat,Ant|What can fly?,Heron,Frog,Snail|Who makes a web?,Spider,Fish,Duck|What can live in water?,Fish,Horse,Hen|What has a shell?,Snail,Moth,Worm|What starts as a tadpole?,Frog,Goat,Hen|What can keep you dry?,Raincoat,Shell,Leaf|Where does sand sink?,Bottom,Sky,Top|What can you cross on?,Bridge,Cloud,Fish|What falls from a cloud?,Rain,Sand,Grass'),
  ];
  if (world === 'c2w2') return [
    ...list('Find the meaning', w => `What does “${w}” mean?`, rows('damp,A little wet,Very tall,Full of light|swift,Fast,Soft,Cold|faint,Hard to see,Very loud,Easy to break|brittle,Easy to break,Gentle,Very bright|still,Not moving,Very quick,Far away|hollow,Empty inside,Full of water,Very hard|huge,Very big,Very quiet,Very small|glow,Give off light,Make a knot,Run fast|gather,Bring together,Hide away,Run apart|mend,Fix,Count,Open')),
    ...list('Find the opposite', w => `What is the opposite of “${w}”?`, rows('up,Down,Near,Slow|early,Late,Open,Dry|bright,Dark,Round,Full|smooth,Rough,Cool,Wide|empty,Full,Tall,Fast|soft,Hard,Quiet,Small|tall,Short,Light,Thin|quiet,Loud,Warm,Wide|clean,Dirty,Soft,Right|deep,Shallow,Fast,Cold')),
    ...list('Find the rhyme', w => `Which word rhymes with “${w}”?`, rows('tree,Bee,Leaf,Bark|moon,Spoon,Star,Sun|light,Kite,Bell,Cloud|trail,Snail,Stick,Road|sky,Fly,Rain,Wind|bell,Shell,Dock,Gate|moss,Loss,Stem,Rock|leaf,Beef,Grass,Twig|day,Play,Night,Noon|rain,Train,Road,Moon')),
    ...choices('Read a sign', 'Keep out. May you go in?,No,Yes,Run|Turn left. Which way?,Left,Right,Back|Wet floor. What is wet?,Floor,Door,Roof|Wait here. What do you do?,Wait,Run,Climb|Walk slowly. How do you walk?,Slowly,Fast,Backward|Feed the birds. Who gets food?,Birds,Frogs,Fish|Do not step on grass. Where can you walk?,On the path,On the grass,In the flowers|Quiet please. How should you speak?,Softly,Loudly,Quickly|Meet at the oak. Where do you meet?,At a tree,At a river,At a dock|Mind the step. What should you watch?,The step,The clouds,Your bag'),
    ...choices('Read a clue', 'The owl hoots. What makes the sound?,Owl,Dog,Fox|Wick shut the gate. What is shut?,Gate,Book,Box|Mara wore red boots. What color?,Red,Blue,Green|The wind shook a branch. What shook?,Branch,Stone,Boot|Lark ate two pears. What did she eat?,Pears,Apples,Bread|The moth sat on a leaf. Where was it?,On a leaf,On a rock,In a cup|Mara lent Wick a rope. What did she lend?,Rope,Map,Hat|Rain soaked the path. What made it wet?,Rain,Wind,Sun|The squirrel ran up a tree. Which way?,Up,Down,Left|The lamp went out. What got darker?,The path,A clock,A bell'),
  ];
  if (world === 'c2w4') return [
    ...add('Count the bolts', 'bolts'), ...take('Unload the cart', 'crates'),
    ...sizes.map(n => numbers('Weigh the load', `A box is ${n} kg. Add 5 kg. How much?`, n + 5)),
    ...nextNumber('Find the pattern', 2),
    ...choices('In the workshop', 'What can turn?,Wheel,Wall,Sign|What can tell time?,Clock,Box,Hat|What helps you see in the dark?,Lamp,Rope,Cart|What can pull a cart?,Engine,Bench,Book|What tool hits a nail?,Hammer,Brush,Spoon|What can hold bolts?,Bucket,Bell,Boot|What can shut a gate?,Latch,Wheel,Lamp|What protects your eyes?,Goggles,Gloves,Socks|What can show the way?,Map,Cup,Coat|What can stop a cart?,Brake,Flag,Whistle'),
  ];
  if (world === 'c2w5') return [
    ...sizes.map(n => numbers('Walk the trail', `Walk ${n} steps. Walk 4 more. How many?`, n + 4)),
    ...sizes.map(n => numbers('Climb the tower', `Climb ${n + 7} steps. Go down 7. How high?`, n)),
    ...list('Read the compass', w => `What is opposite ${w}?`, rows('north,South,East,West|south,North,West,East|east,West,North,South|west,East,North,South|left,Right,Up,Down|right,Left,Up,Down|up,Down,Left,Right|down,Up,Right,Left|in,Out,Back,Next|ahead,Behind,Above,Below')),
    ...sizes.map(n => numbers('Read the map', `Each square is 2 steps. How far is ${n} squares?`, n * 2)),
    ...choices('On the isles', 'What shows north?,Compass,Spoon,Bell|What helps boots grip ice?,Cleats,Paper,Socks|Where can you wait out a storm?,Shelter,Bridge,Cliff|Which way is uphill?,Up,Down,Under|What can the wind blow?,Kite,Rock,Bridge|What can show a route?,Map,Hat,Bowl|What can block your view?,Fog,Boots,Coins|What makes a rope bridge sway?,Wind,Map,Stars|Where can you cross a gap?,Bridge,Wall,Cup|What can mark a turn?,Sign,Cloud,Fish'),
  ];
  return [
    ...add('Count the stars', 'stars'), ...take('Count the lights', 'lamps'),
    ...nextNumber('Read the flashes', 3),
    ...sizes.map(n => numbers('Send the signal', `Two lights blink ${n} times each. How many blinks?`, n * 2)),
    ...choices('At the Starwell', 'What helps you see far stars?,Telescope,Hammer,Clock|What can reflect light?,Mirror,Cloth,Glove|What can hide a star?,Cloud,Lantern,Rope|What glows at night?,Star,Brick,Ladder|What can focus light?,Lens,Book,Desk|What can tell you the time?,Clock,Lens,Lamp|What lets light through?,Clear glass,Wood,Stone|Where can you write a note?,In a book,On a cloud,In the sky|What can make a room bright?,Lamp,Box,Chair|How many switches are on if both are off?,Zero,One,Two'),
  ];
}

function nextLucasBeaconQuestion(world, seen) {
  const pool = LUCAS_BEACON_BANK[world];
  const prefix = `beacon-easy-${world}-`;
  let available = pool.map((_, i) => i).filter(i => !seen[prefix + i]);
  if (!available.length) {
    available = pool.map((_, i) => i);
    available.forEach(i => delete seen[prefix + i]);
  }
  const i = available[Math.floor(Math.random() * available.length)];
  const [style, q, solution, wrong, why, visual] = pool[i], id = prefix + i;
  const choices = shuffleCamp([solution, ...wrong]).map(String);
  seen[id] = 1;
  return { id, easy: true, style, q, type: 'mc', choices, answer: choices.indexOf(String(solution)), why, visual };
}
const LUCAS_BEACON_BANK = Object.fromEntries(CHAPTER_TWO.map(world => [world, lucasBeaconQuestions(world)]));

function showBeaconQuestionVisual(question, world) {
  const el = $('qVisual');
  if (!chapterTwo(world)) { el.hidden = true; return; }
  let visual = question.visual;
  if (!visual && question.style === 'Read the map' && question.easy) {
    const match = question.q.match(/(\d+) squares/);
    if (match) visual = { kind: 'groups', icon: '▣', left: Number(match[1]), right: 2, sign: '×' };
  }
  if (!visual && /Compass|Route decisions|Read the map/.test(question.style)) visual = { kind: 'compass' };
  if (!visual && /Tide chart|Altitude and weather|Star log|Rail timetable/.test(question.style)) {
    const matches = question.q.match(/(?:\d{1,2}:\d{2}|\d+\s(?:cm|m)\b)/g);
    if (matches?.length >= 2) visual = { kind: 'tiles', items: [...new Set(matches)].slice(0, 4) };
  }
  if (!visual && /voltage|Turns|Find the pattern|Workshop patterns|Relay logic/i.test(question.style)) {
    const matches = question.q.match(/\b\d+\b/g);
    if (matches?.length >= 3) visual = { kind: 'tiles', items: matches.slice(0, 4) };
  }
  if (!visual && world === 'c2w2') {
    const vocabulary = { damp:'💧', swift:'💨', faint:'🕯️', brittle:'🪵', glow:'✨', mend:'🧵',
      tree:'🌳', moon:'🌙', kite:'🪁', trail:'🥾', sky:'☁️', bell:'🔔', moss:'🌿', leaf:'🍃', day:'☀️', rain:'🌧️' };
    const word = question.q.match(/“([a-z]+)”/)?.[1];
    if (vocabulary[word]) visual = { kind: 'tiles', items: [vocabulary[word], word] };
  }
  if (!visual) {
    const scene = WORLDS[world];
    const symbol = { c2w1:'🌾', c2w2:'🌿', c2w4:'⚙️', c2w5:'🧭', c2w3:'🔭' }[world];
    el.innerHTML = `<div class="q-art" aria-hidden="true" style="--q-scene:url('art/battle-${world}.webp')"><span>${symbol}</span></div>`;
    el.setAttribute('aria-label', scene.name);
  } else {
    el.removeAttribute('aria-label');
    const dots = (count, icon) => `<span class="q-count" aria-label="${count}">${Array.from({ length: count }, () => `<span aria-hidden="true">${icon}</span>`).join('')}</span>`;
    if (visual.kind === 'groups') {
      el.innerHTML = `${dots(visual.left, visual.icon)}<b>${visual.sign}</b>${dots(visual.right, visual.icon)}`;
    } else if (visual.kind === 'compass') {
      el.innerHTML = '<div class="q-compass" role="img" aria-label="Compass: north above, east right, south below, west left"><b>N</b><b>W</b><span>✦</span><b>E</b><b>S</b></div>';
    } else if (visual.kind === 'gauges') {
      const gauge = value => `<span class="q-gauge" style="--water:${value === '?' ? 0 : value * 6}%"><b>${value}</b></span>`;
      el.innerHTML = `${gauge(visual.items[0])}<b>${visual.arrow}</b>${gauge(visual.items[1])}`;
    } else {
      el.innerHTML = visual.items.map(item => `<span class="q-data">${esc(String(item))}</span>`).join('');
    }
  }
  el.hidden = false;
}
