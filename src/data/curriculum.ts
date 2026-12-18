import type { GameState } from '../utils/storage';

export const AVATAR_ZAIN =
  'data:image/jpeg;base64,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';

export const AVATAR_ROBO =
  'data:image/jpeg;base64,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';

export interface Question {
  id: string;
  ch: number;
  type: 'MCQ' | 'True/False' | 'Scientific Term' | 'Give Reason' | 'What Happens If' | 'Correct' | 'Compare';
  src: string;
  diff: string;
  q: string;
  opts?: string[];
  ans?: number;
  model?: string;
  keywords?: string[];
  exp: string;
}

export const QUESTION_BANK: Question[] = [
  { id: 'c1q1', ch: 1, type: 'MCQ', src: 'Assmt', diff: 'Apply', q: 'When you bend your arm upward, what happens to your inner (biceps) and outer (triceps) muscles?', opts: ['Biceps contracts, triceps relaxes', 'Biceps relaxes, triceps contracts', 'Both muscles contract tightly', 'Both muscles push the bone'], ans: 0, exp: 'Muscles only pull! Bending pulls the forearm up using the inner biceps (contracts/hardens) while the outer triceps relaxes.' },
  { id: 'c1q2', ch: 1, type: 'MCQ', src: 'Original', diff: 'Understand', q: 'About how many bones make up an adult human skeleton?', opts: ['56 bones', '106 bones', '206 bones', '506 bones'], ans: 2, exp: 'An adult human skeleton has about 206 bones supporting and protecting the body.' },
  { id: 'c1q3', ch: 1, type: 'MCQ', src: 'Book', diff: 'Understand', q: 'Which set of bones protects the heart and lungs?', opts: ['Skull', 'Ribs (rib cage)', 'Knee bones', 'Finger bones'], ans: 1, exp: 'The ribs form a protective cage around the heart and lungs, while the skull protects the brain.' },
  { id: 'c1q4', ch: 1, type: 'MCQ', src: 'Original', diff: 'Apply', q: 'Which joint allows your arm to rotate in ALL directions?', opts: ['Elbow joint', 'Knee joint', 'Shoulder joint', 'Finger joint'], ans: 2, exp: 'The shoulder joint rotates in all directions; the elbow bends in only one direction.' },
  { id: 'c1q5', ch: 1, type: 'True/False', src: 'Book', diff: 'Understand', q: 'True or False: Muscles can both pull and push bones to move joints.', opts: ['True', 'False'], ans: 1, exp: 'False! Muscles can ONLY pull — they never push. Opposite pairs move bones in two directions.' },
  { id: 'c1q6', ch: 1, type: 'True/False', src: 'Original', diff: 'Understand', q: 'True or False: The skull protects the brain inside your head.', opts: ['True', 'False'], ans: 0, exp: 'True! The hard skull bones act as a helmet protecting the brain.' },
  { id: 'c1q7', ch: 1, type: 'Scientific Term', src: 'Original', diff: 'Understand', q: 'Write the scientific term: The soft smooth cushion between bones inside a joint that lets them move without rubbing.', model: 'Cartilage', keywords: ['cartilage'], exp: 'Cartilage cushions the ends of bones inside joints so movement is smooth.' },
  { id: 'c1q8', ch: 1, type: 'Scientific Term', src: 'Book', diff: 'Understand', q: 'Write the scientific term: The place where two bones meet and move.', model: 'Joint', keywords: ['joint'], exp: 'Joints connect bones and allow bending, twisting, or rotating.' },
  { id: 'c1q9', ch: 1, type: 'Give Reason', src: 'Assmt', diff: 'Higher', q: 'Give a reason: Your backbone is made of many small connected bones instead of one long solid bone.', model: 'To allow the body to bend and twist flexibly while protecting the spinal cord.', keywords: ['bend', 'flex', 'twist'], exp: 'Many small connected bones give flexibility so you can bend easily.' },
  { id: 'c1q10', ch: 1, type: 'Give Reason', src: 'Book', diff: 'Apply', q: 'Give a reason: A rabbit has long, strong hind legs.', model: 'To help it push off the ground and jump far to escape predators.', keywords: ['jump', 'hop', 'escape'], exp: 'Different animals have bone shapes suited to how they move.' },
  { id: 'c1q11', ch: 1, type: 'What Happens If', src: 'Original', diff: 'Higher', q: 'What happens if a camel did NOT have wide toe bones and thick knee calluses?', model: 'Its feet would sink into soft sand and hot desert sand would hurt its knees when kneeling.', keywords: ['sink', 'hot', 'sand', 'hurt'], exp: 'Wide toe bones spread weight; knee calluses protect against hot sand.' },
  { id: 'c1q12', ch: 1, type: 'What Happens If', src: 'Assmt', diff: 'Apply', q: 'What happens to the inner biceps muscle when you straighten your arm fully?', model: 'The biceps relaxes and becomes softer while the outer triceps contracts.', keywords: ['relax', 'soft', 'triceps'], exp: 'Opposite muscles work in pairs: triceps contracts to straighten, biceps relaxes.' },
  { id: 'c1q13', ch: 1, type: 'Correct', src: 'Original', diff: 'Understand', q: 'Correct the underlined word: The _elbow_ joint can rotate in all directions.', model: 'Shoulder', keywords: ['shoulder'], exp: 'The shoulder rotates in all directions; the elbow moves in only one.' },
  { id: 'c1q14', ch: 1, type: 'Compare', src: 'Book', diff: 'Apply', q: 'Compare the movement of the shoulder joint and the elbow joint.', model: 'Shoulder rotates in all directions; elbow bends in only one direction.', keywords: ['all direction', 'one direction'], exp: 'Shoulder = multi-directional; Elbow = one-directional.' },

  { id: 'c2q1', ch: 2, type: 'MCQ', src: 'Assmt', diff: 'Understand', q: 'What do cold-blooded animals like lizards, snakes, and frogs do during cold winter?', opts: ['Migrate to the ocean', 'Hibernate in soil or rock crevices', 'Grow thick winter fur', 'Stay super active all day'], ans: 1, exp: 'Cold-blooded animals slow down when it is cold and hibernate underground until spring.' },
  { id: 'c2q2', ch: 2, type: 'MCQ', src: 'Book', diff: 'Understand', q: 'Which birds migrate to warm Egypt during winter?', opts: ['Penguins only', 'Flamingos and ducks', 'Ostriches', 'Chickens'], ans: 1, exp: 'Flamingos and ducks fly south to warm Egypt in winter for mild weather and food.' },
  { id: 'c2q3', ch: 2, type: 'MCQ', src: 'Original', diff: 'Apply', q: 'Which traditional Egyptian clothing uses air convection to keep people cool?', opts: ['Heavy wool coat', 'Loose-fitting galabeya', 'Tight black jacket', 'Plastic raincoat'], ans: 1, exp: 'A loose galabeya lets warm air rise and escape through convection.' },
  { id: 'c2q4', ch: 2, type: 'MCQ', src: 'Original', diff: 'Understand', q: 'During which season does a luffa or tomato plant sprout and spread large leaves?', opts: ['Freezing winter', 'Warm summer', 'Snowy night', 'Deep autumn'], ans: 1, exp: 'Luffa sprouts in warm summer, makes yellow flowers, and withers in winter.' },
  { id: 'c2q5', ch: 2, type: 'True/False', src: 'Book', diff: 'Understand', q: 'True or False: Birds like flamingos and ducks migrate to Egypt in winter because it is warmer.', opts: ['True', 'False'], ans: 0, exp: 'True! They escape cold climates to find warmth and food in Egypt.' },
  { id: 'c2q6', ch: 2, type: 'True/False', src: 'Original', diff: 'Understand', q: 'True or False: Lizards and frogs are more active on freezing winter mornings than on warm sunny days.', opts: ['True', 'False'], ans: 1, exp: 'False! Cold-blooded animals slow down in cold weather and become active when warm.' },
  { id: 'c2q7', ch: 2, type: 'Scientific Term', src: 'Original', diff: 'Understand', q: 'Write the scientific term: A winter resting state when cold-blooded animals stay inactive underground or in rock crevices.', model: 'Hibernation', keywords: ['hibernat'], exp: 'Hibernation lets lizards, snakes, and frogs survive cold winters.' },
  { id: 'c2q8', ch: 2, type: 'Scientific Term', src: 'Book', diff: 'Understand', q: 'Write the scientific term: The seasonal journey of birds to warmer countries like Egypt in winter.', model: 'Migration', keywords: ['migrat'], exp: 'Migration helps birds survive harsh cold winters.' },
  { id: 'c2q9', ch: 2, type: 'Give Reason', src: 'Assmt', diff: 'Apply', q: 'Give a reason: The fennec fox has very large ears in the Egyptian desert.', model: 'Its giant ears act like radiators to release heat and cool its body.', keywords: ['cool', 'heat', 'radiator'], exp: 'Large ears let excess body heat escape easily into the air.' },
  { id: 'c2q10', ch: 2, type: 'Give Reason', src: 'Original', diff: 'Apply', q: 'Give a reason: Seasonal plants like luffa leave dry seeds behind when they wither in winter.', model: 'So new plants can sprout again when warm summer returns next year.', keywords: ['sprout', 'new', 'next year', 'summer'], exp: 'Seeds keep the species alive through the cold winter.' },
  { id: 'c2q11', ch: 2, type: 'What Happens If', src: 'Book', diff: 'Apply', q: 'What happens to a luffa plant when winter arrives?', model: 'Its fruits turn brown, its leaves wither, and it drops seeds for next year.', keywords: ['brown', 'wither', 'seed'], exp: 'Cold temperatures end the growing season for luffa.' },
  { id: 'c2q12', ch: 2, type: 'What Happens If', src: 'Original', diff: 'Apply', q: 'What happens to the activity level of a snake when the temperature drops very low?', model: 'It becomes slow and inactive, and enters hibernation in rock crevices or soil.', keywords: ['slow', 'inactive', 'hibernat'], exp: 'Cold-blooded animals cannot warm themselves up like mammals.' },
  { id: 'c2q13', ch: 2, type: 'Correct', src: 'Original', diff: 'Understand', q: 'Correct the underlined word: A luffa plant sprouts and spreads large leaves in _winter_.', model: 'Summer (warm season)', keywords: ['summer', 'warm'], exp: 'Luffa grows in warm summer and withers in winter.' },
  { id: 'c2q14', ch: 2, type: 'Compare', src: 'Assmt', diff: 'Apply', q: 'Compare hibernation in lizards with migration in flamingos.', model: 'Lizards stay and sleep underground in cold places; flamingos travel far to warm Egypt.', keywords: ['underground', 'sleep', 'travel', 'warm'], exp: 'Both are smart survival strategies for winter!' },

  { id: 'c3q1', ch: 3, type: 'MCQ', src: 'Assmt', diff: 'Understand', q: 'What are the EXACT three conditions needed for a seed to germinate?', opts: ['Water, sunlight, and soil', 'Water, air, and appropriate temperature', 'Sunlight, fertilizer, and water', 'Air, darkness, and ice'], ans: 1, exp: 'Germination needs Water, Air, and Appropriate temperature.' },
  { id: 'c3q2', ch: 3, type: 'MCQ', src: 'Book', diff: 'Understand', q: "What color does iodine solution turn when dropped onto starch inside a seed's cotyledons?", opts: ['Bright red', 'Blue-black', 'Yellow', 'Clear green'], ans: 1, exp: 'Iodine solution turns BLUE-BLACK in the presence of starch!' },
  { id: 'c3q3', ch: 3, type: 'MCQ', src: 'Original', diff: 'Apply', q: 'Why do seeds completely submerged underwater in a glass FAIL to germinate?', opts: ['Too much sunlight', 'No air (oxygen)', 'Too much fertilizer', 'Not enough water'], ans: 1, exp: 'Water blocks AIR from reaching the seed.' },
  { id: 'c3q4', ch: 3, type: 'MCQ', src: 'Original', diff: 'Understand', q: 'Which part of a seed stores food as starch for the baby plant?', opts: ['Roots', 'Cotyledons', 'Petals', 'Bark'], ans: 1, exp: 'The two cotyledons store starch to feed the embryo before leaves open.' },
  { id: 'c3q5', ch: 3, type: 'True/False', src: 'Book', diff: 'Understand', q: 'True or False: Seeds need bright sunlight in order to germinate inside the soil.', opts: ['True', 'False'], ans: 1, exp: 'False! Seeds can germinate in the dark if they have water, air, and warmth.' },
  { id: 'c3q6', ch: 3, type: 'True/False', src: 'Original', diff: 'Understand', q: 'True or False: Fertilizer is required just to make a seed sprout.', opts: ['True', 'False'], ans: 1, exp: 'False! The seed uses its own stored starch inside the cotyledons to germinate.' },
  { id: 'c3q7', ch: 3, type: 'Scientific Term', src: 'Original', diff: 'Understand', q: 'Write the scientific term: An experiment where you change ONLY ONE condition and keep all other conditions the same.', model: 'Fair test', keywords: ['fair test'], exp: 'A fair test isolates the effect of one single variable.' },
  { id: 'c3q8', ch: 3, type: 'Scientific Term', src: 'Book', diff: 'Understand', q: 'Write the scientific term: The tiny baby plant waiting inside a seed.', model: 'Embryo', keywords: ['embryo'], exp: 'The embryo develops into the root, stem, and leaves.' },
  { id: 'c3q9', ch: 3, type: 'Give Reason', src: 'Assmt', diff: 'Apply', q: 'Give a reason: Seeds completely submerged underwater fail to germinate.', model: 'Because they do not get enough air (oxygen) underwater.', keywords: ['air', 'oxygen'], exp: 'Seeds need air to breathe and germinate.' },
  { id: 'c3q10', ch: 3, type: 'Give Reason', src: 'Book', diff: 'Understand', q: 'Give a reason: Scientists drop iodine solution onto cut bean seeds.', model: 'To test whether the cotyledons contain starch (it turns blue-black).', keywords: ['starch', 'blue-black'], exp: 'Iodine is the standard test for starch.' },
  { id: 'c3q11', ch: 3, type: 'What Happens If', src: 'Assmt', diff: 'Apply', q: 'What happens if you place moist seeds on cotton inside a refrigerator?', model: 'They will NOT germinate because the temperature is too cold.', keywords: ['not germinate', 'cold', 'temperature'], exp: 'Appropriate warmth is essential for germination.' },
  { id: 'c3q12', ch: 3, type: 'What Happens If', src: 'Original', diff: 'Apply', q: 'What happens if you leave seeds on completely dry cotton in a warm room?', model: 'They will NOT germinate because they lack water.', keywords: ['not germinate', 'water', 'dry'], exp: 'Water is needed to soften the seed and wake the embryo.' },
  { id: 'c3q13', ch: 3, type: 'Correct', src: 'Original', diff: 'Understand', q: 'Correct the underlined word: Adding iodine solution to starch turns it _bright red_.', model: 'Blue-black', keywords: ['blue', 'black'], exp: 'Starch turns iodine solution blue-black.' },
  { id: 'c3q14', ch: 3, type: 'Compare', src: 'Original', diff: 'Apply', q: 'In a fair test checking if WATER is needed for germination, what should you change and what stays the same?', model: 'Change ONLY water (moist vs dry cotton). Keep air and temperature identical.', keywords: ['water', 'same', 'identical'], exp: 'Change only the tested condition!' },

  { id: 'c4q1', ch: 4, type: 'MCQ', src: 'Assmt', diff: 'Understand', q: 'Which two conditions does a young plant need AFTER germination to grow strong and healthy?', opts: ['Darkness and ice', 'Sunlight and fertilizer', 'Extra salt and cold air', 'Only dry sand'], ans: 1, exp: 'After leaves open, sunlight lets the plant make food and fertilizer supplies nutrients.' },
  { id: 'c4q2', ch: 4, type: 'MCQ', src: 'Original', diff: 'Apply', q: 'Why did 3,000-year-old wheat seeds inside ancient Egyptian pyramids still contain starch?', opts: ['They were painted blue', "Egypt's dry air prevented germination", 'They were underwater', 'They had extra fertilizer'], ans: 1, exp: 'Dry air prevented germination so their starch remained stored.' },
  { id: 'c4q3', ch: 4, type: 'MCQ', src: 'Book', diff: 'Understand', q: 'How do leaves look on a healthy plant grown in bright sunlight?', opts: ['Yellowish and droopy', 'Dark green and strong', 'White and dry', 'Black and thin'], ans: 1, exp: 'Sunlight allows healthy food-making, producing dark green leaves and thick stems.' },
  { id: 'c4q4', ch: 4, type: 'MCQ', src: 'Original', diff: 'Understand', q: 'What natural river mud in Egypt acts like a rich liquid fertilizer for farms?', opts: ['Desert sand', 'Nile silt', 'Sea salt', 'Plastic foam'], ans: 1, exp: 'Nile silt carries natural nutrients and minerals for crops.' },
  { id: 'c4q5', ch: 4, type: 'True/False', src: 'Original', diff: 'Understand', q: 'True or False: A plant receiving sunlight grows dark green leaves and thick, strong stems.', opts: ['True', 'False'], ans: 0, exp: 'True! Sunlight supports healthy plant growth.' },
  { id: 'c4q6', ch: 4, type: 'True/False', src: 'Book', diff: 'Apply', q: 'True or False: A plant grown inside a dark box becomes shorter, thicker, and darker green.', opts: ['True', 'False'], ans: 1, exp: 'False! Without light, it becomes yellowish with thin, long, weak stems.' },
  { id: 'c4q7', ch: 4, type: 'Scientific Term', src: 'Original', diff: 'Understand', q: 'Write the scientific term: Natural nutrient-rich soil brought by the Nile River that acts like fertilizer.', model: 'Nile silt', keywords: ['silt'], exp: 'Nile silt naturally enriches Egyptian soil.' },
  { id: 'c4q8', ch: 4, type: 'Scientific Term', src: 'Book', diff: 'Understand', q: 'Write the scientific term: Substance added to soil to supply nutrients so plants grow bigger and stronger.', model: 'Fertilizer', keywords: ['fertilizer'], exp: 'Fertilizer boosts essential minerals for healthy stems and leaves.' },
  { id: 'c4q9', ch: 4, type: 'Give Reason', src: 'Assmt', diff: 'Understand', q: 'Give a reason: Farmers add fertilizer to soil where crops are growing.', model: 'To supply essential nutrients so plants grow bigger, taller, and stronger.', keywords: ['nutrient', 'bigger', 'stronger', 'taller'], exp: 'Nutrients build sturdy plant tissues.' },
  { id: 'c4q10', ch: 4, type: 'Give Reason', src: 'Book', diff: 'Apply', q: 'Give a reason: A plant needs sunlight after its green leaves open.', model: 'Because it uses sunlight to make its own food and stay healthy.', keywords: ['food', 'energy', 'make'], exp: 'Without sunlight, leaves turn yellow and stems grow weak.' },
  { id: 'c4q11', ch: 4, type: 'What Happens If', src: 'Book', diff: 'Understand', q: 'What happens to a growing plant kept in a dark place with NO sunlight?', model: 'Its leaves turn yellowish and its stems become thin, long, and weak.', keywords: ['yellow', 'thin', 'weak'], exp: 'Lack of sunlight prevents proper food production.' },
  { id: 'c4q12', ch: 4, type: 'What Happens If', src: 'Original', diff: 'Apply', q: 'What happens when you give one plant fertilizer and keep the other identical plant without fertilizer?', model: 'The plant with fertilizer grows bigger, taller, and stronger with healthier leaves.', keywords: ['bigger', 'taller', 'stronger', 'health'], exp: 'Fertilizer supplies extra nutrients for better growth.' },
  { id: 'c4q13', ch: 4, type: 'Correct', src: 'Book', diff: 'Apply', q: 'Correct the underlined word: A plant kept in darkness has _dark green_ and thick stems.', model: 'Yellowish (and thin, weak)', keywords: ['yellow', 'weak', 'thin'], exp: 'Darkness turns leaves yellowish and weakens stems.' },
  { id: 'c4q14', ch: 4, type: 'Compare', src: 'Original', diff: 'Understand', q: "Compare the conditions needed for GERMINATION vs. the extra conditions needed for GROWTH.", model: 'Germination: water, air, warmth. Growth adds: sunlight and fertilizer.', keywords: ['sunlight', 'fertilizer', 'water', 'air'], exp: "Two different stages in a plant's life!" },

  { id: 'c5q1', ch: 5, type: 'MCQ', src: 'Assmt', diff: 'Apply', q: 'A microscope has an eyepiece lens of 10× and an objective lens of 40×. What is the TOTAL magnification?', opts: ['50×', '400×', '30×', '4×'], ans: 1, exp: 'Multiply: 10 × 40 = 400×!' },
  { id: 'c5q2', ch: 5, type: 'MCQ', src: 'Book', diff: 'Understand', q: 'Which flower part has a swelling at its base that develops into the fruit?', opts: ['Male stamen', 'Female pistil', 'Green sepal', 'Bright petal'], ans: 1, exp: 'The female pistil has a swollen base that becomes the fruit.' },
  { id: 'c5q3', ch: 5, type: 'MCQ', src: 'Original', diff: 'Apply', q: 'If an eyepiece is 10× and an objective is 10×, what is the total magnification?', opts: ['20×', '100×', '10×', '1000×'], ans: 1, exp: 'Total magnification = 10 × 10 = 100×!' },
  { id: 'c5q4', ch: 5, type: 'MCQ', src: 'Assmt', diff: 'Apply', q: 'Where should you place a microscope for safe, accurate viewing?', opts: ['On a tilted chair in direct sunlight', 'On a flat bright table away from direct sunlight', 'In a dark closet', 'Under running water'], ans: 1, exp: 'Use a flat, bright spot away from direct sunlight (which can hurt your eyes!).' },
  { id: 'c5q5', ch: 5, type: 'True/False', src: 'Original', diff: 'Apply', q: 'True or False: Under a microscope, an image appears upright and facing the exact same direction as real life.', opts: ['True', 'False'], ans: 1, exp: 'False! Microscope images appear upside down and reversed left-to-right.' },
  { id: 'c5q6', ch: 5, type: 'True/False', src: 'Book', diff: 'Understand', q: 'True or False: Bees help luffa flowers develop into fruits by carrying pollen.', opts: ['True', 'False'], ans: 0, exp: 'True! Bees transfer yellow pollen from male to female flowers.' },
  { id: 'c5q7', ch: 5, type: 'Scientific Term', src: 'Original', diff: 'Understand', q: 'Write the scientific term: The transfer of yellow pollen from the male stamen to the pistil tip of a female flower.', model: 'Pollination', keywords: ['pollination'], exp: 'Pollination is required before fruit can grow.' },
  { id: 'c5q8', ch: 5, type: 'Scientific Term', src: 'Book', diff: 'Understand', q: 'Write the scientific term: The powder-like yellow grains produced by the stamen of a male flower.', model: 'Pollen', keywords: ['pollen'], exp: 'Pollen attaches to the female pistil tip.' },
  { id: 'c5q9', ch: 5, type: 'Give Reason', src: 'Assmt', diff: 'Apply', q: 'Give a reason: When using a microscope, always start viewing at the lowest magnification.', model: 'Because it gives the widest and brightest view, making it easier to find the object.', keywords: ['wide', 'bright', 'find'], exp: 'Low power locates the specimen quickly and safely.' },
  { id: 'c5q10', ch: 5, type: 'Give Reason', src: 'Book', diff: 'Apply', q: 'Give a reason: Lower the cover glass slowly at an angle when preparing a microscope slide.', model: 'To prevent air bubbles from getting trapped under the glass.', keywords: ['air bubble', 'bubble'], exp: 'Bubbles hide the specimen you want to observe.' },
  { id: 'c5q11', ch: 5, type: 'What Happens If', src: 'Book', diff: 'Apply', q: 'What happens if you cover a female luffa flower with a paper bag so no pollen reaches its pistil?', model: 'It will NOT be pollinated, so it turns yellow and falls off without making a fruit.', keywords: ['not pollinat', 'yellow', 'fall off', 'no fruit'], exp: 'No pollen means no fruit development.' },
  { id: 'c5q12', ch: 5, type: 'What Happens If', src: 'Original', diff: 'Apply', q: 'What happens if you look through the eyepiece while turning the knob to bring the objective lens closer to the slide?', model: 'You could accidentally hit and break the glass slide or scratch the lens.', keywords: ['break', 'hit', 'scratch', 'crash'], exp: 'Always look from the SIDE when bringing the lens close.' },
  { id: 'c5q13', ch: 5, type: 'Correct', src: 'Assmt', diff: 'Apply', q: 'Correct the underlined word: When focusing a microscope, turn the knob to move the lens _closer to_ the slide.', model: 'Away from (upward)', keywords: ['away'], exp: 'Always focus while moving the lens away from the slide.' },
  { id: 'c5q14', ch: 5, type: 'Compare', src: 'Book', diff: 'Understand', q: 'Compare a male luffa flower with a female luffa flower.', model: 'Male has stamen producing yellow pollen. Female has pistil and a swelling at its base that becomes fruit.', keywords: ['stamen', 'pollen', 'pistil', 'swelling'], exp: 'Luffa has separate male and female flowers on the same plant.' },

  { id: 'c6q1', ch: 6, type: 'MCQ', src: 'Assmt', diff: 'Understand', q: 'About how many months does a baby develop inside its mother before birth?', opts: ['3 months', '6 months', '9 months', '18 months'], ans: 2, exp: 'Babies develop for about 9 months inside the mother.' },
  { id: 'c6q2', ch: 6, type: 'MCQ', src: 'Original', diff: 'Understand', q: 'Which of the following is the CORRECT order of human life stages?', opts: ['Infancy → Youth → Childhood → Old age', 'Infancy → Childhood → Youth → Adulthood → Old age', 'Childhood → Infancy → Adulthood → Youth', 'Youth → Infancy → Old age → Adulthood'], ans: 1, exp: 'Infancy → Childhood → Youth → Adulthood → Old age.' },
  { id: 'c6q3', ch: 6, type: 'MCQ', src: 'Book', diff: 'Understand', q: 'Which food habit helps you grow healthy and strong?', opts: ['Only sugary candy', 'Washing fruits & vegetables and drinking milk', 'Skipping breakfast daily', 'Drinking soda instead of water'], ans: 1, exp: 'A balanced diet with milk and clean fruits/vegetables builds strong bones.' },
  { id: 'c6q4', ch: 6, type: 'MCQ', src: 'Original', diff: 'Apply', q: 'Which organ gets its main rest and recharge while you get enough sleep?', opts: ['Your hair', 'Your brain', 'Your fingernails', 'Your shoes'], ans: 1, exp: 'During sleep, your brain rests and your body builds up growing tissues.' },
  { id: 'c6q5', ch: 6, type: 'True/False', src: 'Book', diff: 'Understand', q: 'True or False: Children inherit features only from their father.', opts: ['True', 'False'], ans: 1, exp: 'False! Children inherit features from BOTH their mother and father.' },
  { id: 'c6q6', ch: 6, type: 'True/False', src: 'Original', diff: 'Understand', q: 'True or False: Regular exercise makes your heart and muscles stronger.', opts: ['True', 'False'], ans: 0, exp: 'True! Exercise strengthens both heart and skeletal muscles.' },
  { id: 'c6q7', ch: 6, type: 'Scientific Term', src: 'Original', diff: 'Understand', q: 'Write the scientific term: The life stage when children learn to walk, talk, go to school, and strengthen bones.', model: 'Childhood', keywords: ['childhood'], exp: 'Childhood follows infancy and comes before youth.' },
  { id: 'c6q8', ch: 6, type: 'Scientific Term', src: 'Book', diff: 'Understand', q: 'Write the scientific term: Passing traits or features from parents to their children.', model: 'Inheritance', keywords: ['inherit'], exp: 'We inherit traits from both mom and dad.' },
  { id: 'c6q9', ch: 6, type: 'Give Reason', src: 'Assmt', diff: 'Understand', q: 'Give a reason: Getting enough sleep every night is essential during childhood.', model: 'Because the brain rests and the body grows and builds up during sleep.', keywords: ['brain', 'rest', 'build', 'grow'], exp: 'Sleep supports brain health and physical growth.' },
  { id: 'c6q10', ch: 6, type: 'Give Reason', src: 'Original', diff: 'Understand', q: 'Give a reason: You should wash fruits and vegetables before eating them.', model: "To remove dirt and germs so you stay healthy and don't get sick.", keywords: ['dirt', 'germ', 'clean', 'sick', 'health'], exp: 'Clean food protects your growing body.' },
  { id: 'c6q11', ch: 6, type: 'What Happens If', src: 'Original', diff: 'Apply', q: "What happens to a person's heart and muscles when they do proper regular exercise?", model: 'Their heart and muscles become stronger and healthier.', keywords: ['strong'], exp: 'Regular movement builds lasting strength.' },
  { id: 'c6q12', ch: 6, type: 'What Happens If', src: 'Assmt', diff: 'Apply', q: 'What happens if a child does not get enough sleep regularly?', model: 'They feel tired, their brain cannot focus well, and their body growth may suffer.', keywords: ['tired', 'focus', 'grow', 'weak'], exp: 'Sleep is critical for energy and learning.' },
  { id: 'c6q13', ch: 6, type: 'Correct', src: 'Original', diff: 'Understand', q: 'Correct the underlined word: A baby grows inside its mother for about _3 months_ before birth.', model: '9 months', keywords: ['9', 'nine'], exp: 'Human pregnancy lasts about 9 months.' },
  { id: 'c6q14', ch: 6, type: 'Compare', src: 'Book', diff: 'Understand', q: 'Name the three daily habits needed for healthy human growth.', model: 'Healthy balanced diet, enough sleep, and regular proper exercise.', keywords: ['diet', 'sleep', 'exercise'], exp: 'Diet + Sleep + Exercise = Healthy Childhood!' },

  { id: 'c7q1', ch: 7, type: 'MCQ', src: 'Assmt', diff: 'Understand', q: "Which pair of animals reproduces by GIVING BIRTH and feeding babies mother's milk?", opts: ['Chicken and snake', 'Cat and camel', 'Frog and fish', 'Turtle and duck'], ans: 1, exp: 'Cats and camels are mammals.' },
  { id: 'c7q2', ch: 7, type: 'MCQ', src: 'Original', diff: 'Understand', q: 'Which of these is a famous nature reserve in Egypt?', opts: ['Ras Mohammed National Park', 'Niagara Falls', 'Amazon Dome', 'Yellowstone Park'], ans: 0, exp: 'Ras Mohammed & White Desert are Egyptian nature reserves.' },
  { id: 'c7q3', ch: 7, type: 'MCQ', src: 'Book', diff: 'Understand', q: 'Which animal releases a HUGE number of eggs into the water?', opts: ['Cat', 'Camel', 'Fish', 'Dog'], ans: 2, exp: 'Fish lay thousands of eggs so plenty survive in water.' },
  { id: 'c7q4', ch: 7, type: 'MCQ', src: 'Original', diff: 'Apply', q: 'Which group includes ONLY animals that lay eggs?', opts: ['Chicken, snake, frog', 'Cat, chicken, fish', 'Camel, dog, snake', 'Frog, cat, turtle'], ans: 0, exp: 'Chickens, snakes, frogs, and fish all lay eggs.' },
  { id: 'c7q5', ch: 7, type: 'True/False', src: 'Assmt', diff: 'Understand', q: 'True or False: Snakes and frogs lay eggs that hatch.', opts: ['True', 'False'], ans: 0, exp: 'True! Both reproduce by laying eggs.' },
  { id: 'c7q6', ch: 7, type: 'True/False', src: 'Original', diff: 'Understand', q: 'True or False: Newborn kittens look completely different from their parents.', opts: ['True', 'False'], ans: 1, exp: "False! Kittens resemble their parents and drink mother's milk." },
  { id: 'c7q7', ch: 7, type: 'Scientific Term', src: 'Original', diff: 'Understand', q: 'Write the scientific term: Protected areas created by Egypt (like Ras Mohammed and White Desert) to save wildlife.', model: 'Nature reserves', keywords: ['reserve', 'national park'], exp: 'Nature reserves protect habitats and endangered species.' },
  { id: 'c7q8', ch: 7, type: 'Scientific Term', src: 'Book', diff: 'Understand', q: 'Write the scientific term: The process when a baby animal breaks out of an egg.', model: 'Hatching', keywords: ['hatch'], exp: 'Birds, reptiles, amphibians, and fish hatch from eggs.' },
  { id: 'c7q9', ch: 7, type: 'Give Reason', src: 'Book', diff: 'Understand', q: 'Give a reason: Fish release a huge number of eggs into the water.', model: 'So that many eggs can survive dangers in the water and grow into fish.', keywords: ['survive', 'danger', 'eaten'], exp: 'High numbers overcome predators and water currents.' },
  { id: 'c7q10', ch: 7, type: 'Give Reason', src: 'Assmt', diff: 'Apply', q: 'Give a reason: Egypt created the White Desert and Ras Mohammed National Parks.', model: 'To protect endangered animals, rare plants, and natural habitats.', keywords: ['protect', 'endanger', 'habitat', 'save'], exp: 'Reserves keep ecosystems balanced and safe.' },
  { id: 'c7q11', ch: 7, type: 'What Happens If', src: 'Original', diff: 'Apply', q: 'What happens if fish only laid 1 or 2 eggs in the open sea?', model: 'They could easily be eaten or lost, and the fish species might disappear.', keywords: ['eaten', 'lost', 'disappear', 'extinct'], exp: "That's why fish lay huge numbers of eggs!" },
  { id: 'c7q12', ch: 7, type: 'What Happens If', src: 'Original', diff: 'Understand', q: 'What happens when animal habitats are NOT protected?', model: 'Endangered species can lose their homes and become extinct.', keywords: ['extinct', 'lose', 'die', 'disappear'], exp: 'Nature reserves prevent habitat loss.' },
  { id: 'c7q13', ch: 7, type: 'Correct', src: 'Book', diff: 'Understand', q: 'Correct the underlined word: A cat reproduces by _laying eggs_.', model: 'Giving birth', keywords: ['birth'], exp: 'Cats are mammals that give birth to live kittens.' },
  { id: 'c7q14', ch: 7, type: 'Compare', src: 'Assmt', diff: 'Apply', q: "Classify these animals into 'Gives Birth' vs 'Lays Eggs': camel, chicken, frog, cat.", model: 'Gives birth: camel, cat. Lays eggs: chicken, frog.', keywords: ['camel', 'cat', 'chicken', 'frog'], exp: 'Mammals give birth; birds and amphibians lay eggs.' },

  { id: 'c8q1', ch: 8, type: 'MCQ', src: 'Assmt', diff: 'Apply', q: 'On the official 0–8 cloud cover scale, what weather is recorded when cloud cover is 5?', opts: ['Cloudy', 'Sunny', 'Stormy', 'Freezing'], ans: 1, exp: '0–6 = Sunny! Only 7–8 = Cloudy.' },
  { id: 'c8q2', ch: 8, type: 'MCQ', src: 'Book', diff: 'Understand', q: 'In which general direction do clouds usually move across Egypt and Japan?', opts: ['East to West', 'West to East', 'North to South', 'They never move'], ans: 1, exp: 'Clouds generally move from WEST to EAST.' },
  { id: 'c8q3', ch: 8, type: 'MCQ', src: 'Original', diff: 'Apply', q: 'Which of these is the BEST fixed reference point to track cloud movement?', opts: ['A driving car', 'A tall building or tower', 'A flying bird', 'A drifting boat'], ans: 1, exp: 'A reference point must stay completely still.' },
  { id: 'c8q4', ch: 8, type: 'MCQ', src: 'Original', diff: 'Understand', q: 'What do the bright WHITE areas show in a Meteosat weather satellite photo?', opts: ['Desert sand', 'Clouds', 'Highways', 'Green forests'], ans: 1, exp: 'White areas on weather satellite images represent cloud cover.' },
  { id: 'c8q5', ch: 8, type: 'True/False', src: 'Original', diff: 'Apply', q: "True or False: If it is raining heavily and cloud cover is 6, the weather is still recorded as 'Sunny'.", opts: ['True', 'False'], ans: 1, exp: 'False! Rain or snow ALWAYS overrides cloud cover.' },
  { id: 'c8q6', ch: 8, type: 'True/False', src: 'Book', diff: 'Understand', q: 'True or False: Weather radar uses radio waves to predict rainfall 1–3 hours ahead.', opts: ['True', 'False'], ans: 0, exp: 'True! Radar helps forecast incoming rain in the short term.' },
  { id: 'c8q7', ch: 8, type: 'Scientific Term', src: 'Original', diff: 'Understand', q: 'Write the scientific term: The hot, dry, dusty sandstorm winds that blow across Egypt in spring.', model: 'Khamsin', keywords: ['khamsin'], exp: 'Khamsin winds bring sandy spring weather to Egypt.' },
  { id: 'c8q8', ch: 8, type: 'Scientific Term', src: 'Assmt', diff: 'Understand', q: 'Write the scientific term: The famous weather satellite orbiting ~35,800 km above Earth.', model: 'Meteosat', keywords: ['meteosat'], exp: 'Meteosat tracks huge cloud systems from space.' },
  { id: 'c8q9', ch: 8, type: 'Give Reason', src: 'Assmt', diff: 'Apply', q: 'Give a reason: Use a building or tower as a reference point when tracking clouds, NOT a moving car.', model: 'Because a building is fixed in one place, while a moving car gives a wrong direction.', keywords: ['fixed', 'still', 'wrong'], exp: 'Only a stationary landmark shows true cloud motion.' },
  { id: 'c8q10', ch: 8, type: 'Give Reason', src: 'Book', diff: 'Apply', q: 'Give a reason: Forecasters look to the WEST to predict upcoming weather in Egypt.', model: 'Because clouds generally travel from west to east.', keywords: ['west', 'east'], exp: 'Clouds in the west are moving toward you!' },
  { id: 'c8q11', ch: 8, type: 'What Happens If', src: 'Book', diff: 'Apply', q: 'What happens to the weather if a satellite image shows thick dark clouds approaching from the WEST?', model: 'The weather will likely get worse (become cloudy or rainy) soon.', keywords: ['worse', 'cloud', 'rain'], exp: 'Incoming clouds from the west bring cloudiness or rain.' },
  { id: 'c8q12', ch: 8, type: 'What Happens If', src: 'Original', diff: 'Apply', q: 'What happens if the sky to the WEST has NO clouds at all?', model: 'Sunny, clear weather will likely continue.', keywords: ['sunny', 'clear', 'continue'], exp: 'With no clouds arriving from the west, skies stay clear.' },
  { id: 'c8q13', ch: 8, type: 'Correct', src: 'Original', diff: 'Understand', q: 'Correct the underlined word: On the 0–8 cloud cover scale, a score of 8 means _Sunny_.', model: 'Cloudy', keywords: ['cloudy'], exp: '7–8 = Cloudy; 0–6 = Sunny.' },
  { id: 'c8q14', ch: 8, type: 'Compare', src: 'Assmt', diff: 'Understand', q: 'Compare weather satellites (Meteosat) with weather radar.', model: 'Satellites view large cloud areas from space; radar uses radio waves to predict rain 1–3 hours ahead.', keywords: ['satellite', 'radar', 'radio', 'cloud'], exp: 'Both tools work together for accurate forecasts.' },

  { id: 'c9q1', ch: 9, type: 'MCQ', src: 'Assmt', diff: 'Apply', q: 'Which set of conditions makes water EVAPORATE the fastest?', opts: ['Cold, dark, and calm', 'Hot, sunny, and windy', 'Freezing and covered', 'Cool and shady'], ans: 1, exp: 'Heat, sunshine, and wind speed up evaporation.' },
  { id: 'c9q2', ch: 9, type: 'MCQ', src: 'Original', diff: 'Understand', q: 'Put the Water Cycle in the CORRECT order:', opts: ['Rain → Sea → Clouds → Evaporation', 'Sea → Evaporation → Condensation → Rain → River → Sea', 'Clouds → Sea → River → Rain', 'River → Rain → Evaporation → Clouds'], ans: 1, exp: 'Sun evaporates sea water → vapor cools into clouds → rain falls → rivers return water to the sea.' },
  { id: 'c9q3', ch: 9, type: 'MCQ', src: 'Book', diff: 'Understand', q: 'Which Egyptian landmark stores freshwater from the Nile for farming and electricity?', opts: ['The Great Pyramid', 'Aswan High Dam', 'Cairo Tower', 'Alexandria Library'], ans: 1, exp: 'The Aswan High Dam manages Nile river water.' },
  { id: 'c9q4', ch: 9, type: 'MCQ', src: 'Original', diff: 'Apply', q: 'Where do water droplets on the OUTSIDE of an ice-water glass come from?', opts: ['They leaked through the glass', 'Condensation of invisible water vapor in the air', 'They melted from the table', 'From sunlight'], ans: 1, exp: 'Invisible air vapor cools on the cold glass and condenses into liquid drops.' },
  { id: 'c9q5', ch: 9, type: 'True/False', src: 'Book', diff: 'Understand', q: 'True or False: Water vapor is a visible white cloud floating in the air.', opts: ['True', 'False'], ans: 1, exp: 'False! Water vapor is completely INVISIBLE.' },
  { id: 'c9q6', ch: 9, type: 'True/False', src: 'Original', diff: 'Apply', q: 'True or False: Wind helps puddles dry up faster by speeding up evaporation.', opts: ['True', 'False'], ans: 0, exp: 'True! Wind blows vapor away so more water evaporates.' },
  { id: 'c9q7', ch: 9, type: 'Scientific Term', src: 'Book', diff: 'Understand', q: 'Write the scientific term: The change of invisible water vapor back into liquid water droplets when cooled.', model: 'Condensation', keywords: ['condensation'], exp: 'Condensation forms clouds, dew, and drops on cold glasses.' },
  { id: 'c9q8', ch: 9, type: 'Scientific Term', src: 'Original', diff: 'Understand', q: 'Write the scientific term: The change of liquid water into invisible water vapor from the surface.', model: 'Evaporation', keywords: ['evaporation'], exp: 'Evaporation happens faster when warm, sunny, and windy.' },
  { id: 'c9q9', ch: 9, type: 'Give Reason', src: 'Assmt', diff: 'Higher', q: 'Give a reason: Water droplets appear on the OUTSIDE of a glass filled with ice water.', model: 'Because invisible water vapor in the air cools on the cold glass and condenses into liquid drops.', keywords: ['vapor', 'cool', 'condens'], exp: "The glass isn't leaking — it's condensation!" },
  { id: 'c9q10', ch: 9, type: 'Give Reason', src: 'Book', diff: 'Apply', q: 'Give a reason: Wet clothes dry faster on a hot, sunny, windy day.', model: 'Because heat, sunlight, and wind all speed up evaporation.', keywords: ['evaporat', 'heat', 'wind', 'sun'], exp: 'Higher temperature and airflow move vapor away fast.' },
  { id: 'c9q11', ch: 9, type: 'What Happens If', src: 'Original', diff: 'Apply', q: 'What happens to the water level in a beaker tightly covered with plastic wrap on a sunny day?', model: 'Vapor gets trapped, condenses on the wrap, and the water level does not drop like an open beaker.', keywords: ['trap', 'condens', 'same', 'less'], exp: 'A cover prevents water vapor from escaping.' },
  { id: 'c9q12', ch: 9, type: 'What Happens If', src: 'Assmt', diff: 'Apply', q: 'What happens to invisible water vapor in winter air when it touches a cold window glass?', model: 'It cools down and condenses into tiny foggy liquid droplets on the window.', keywords: ['cool', 'condens', 'fog', 'droplet'], exp: 'Classic everyday condensation!' },
  { id: 'c9q13', ch: 9, type: 'Correct', src: 'Assmt', diff: 'Apply', q: 'Correct the underlined word: Liquid water turning into invisible water vapor is called _condensation_.', model: 'Evaporation', keywords: ['evaporation'], exp: 'Evaporation = liquid → vapor.' },
  { id: 'c9q14', ch: 9, type: 'Compare', src: 'Book', diff: 'Understand', q: 'Compare evaporation and condensation.', model: 'Evaporation changes liquid water to invisible vapor (heating); condensation changes vapor back to liquid droplets (cooling).', keywords: ['liquid', 'vapor', 'heat', 'cool'], exp: 'They are exact opposite state changes!' }
];

export interface MindMapNode {
  icon: string;
  term: string;
  color: string;
  def: string;
  hook: string;
}

export interface ChapterData {
  id: number;
  title: string;
  marks: number;
  pct: string;
  slots: string;
  audioKey: string;
  facts: string[];
  enrichment: string;
  examTip: string;
  mindMap: {
    center: string;
    color: string;
    nodes: MindMapNode[];
  };
}

export const CHAPTERS: ChapterData[] = [
  {
    id: 1, title: 'Bones and Muscles', marks: 3, pct: '14%', slots: 'Q1(a) Obj • Q3(b) Essay • Q4(b) Essay', audioKey: 'sci_ch1',
    facts: [
      'Adult human skeleton has about <strong>206 bones</strong>.',
      '<strong>Skull</strong> protects the brain; <strong>Ribs</strong> protect heart & lungs; <strong>Backbone</strong> has small connected bones for flexibility.',
      '<strong>Golden Rule:</strong> Muscles ONLY <strong>pull</strong> — never push! Bending arm = biceps contracts, triceps relaxes.',
      '<strong>Cartilage</strong> cushions joints so bones move smoothly without rubbing.'
    ],
    enrichment: '<strong>Egypt Enrichment — Camel:</strong> Knee calluses protect against hot sand, wide toes prevent sinking, fat hump stores energy & releases heat.',
    examTip: 'Always name BOTH muscles when explaining arm bending or straightening!',
    mindMap: {
      center: 'Bones &\nMuscles', color: '#0d9488',
      nodes: [
        { icon: '💪', term: 'Biceps', color: '#e11d48', def: 'Inner front muscle of the upper arm. CONTRACTS and hardens to bend your arm upward.', hook: 'B = Bend! Pulls your forearm up.' },
        { icon: '🦾', term: 'Triceps', color: '#0284c7', def: 'Outer back muscle of the upper arm. CONTRACTS to straighten your arm while biceps relaxes.', hook: 'Partner muscle: one pulls, one rests.' },
        { icon: '🧽', term: 'Cartilage', color: '#14b8a6', def: 'Soft smooth cushion between bones inside a joint so bones move smoothly without rubbing.', hook: 'Squishy shock absorber inside joints!' },
        { icon: '🔄', term: 'Joints', color: '#7c3aed', def: 'Places where two bones meet. Shoulder rotates in ALL directions; elbow bends in ONE direction.', hook: 'Shoulder = 360° • Elbow = hinge door.' },
        { icon: '🛡️', term: 'Skull & Ribs', color: '#d97706', def: 'Skull protects the brain; rib cage protects the heart and lungs.', hook: 'Natural armor around vital organs!' },
        { icon: '🦴', term: 'Backbone', color: '#16a34a', def: 'Made of many small connected bones so your body can bend, twist, and stay flexible.', hook: 'Flexible tower protecting your spine!' }
      ]
    }
  },
  {
    id: 2, title: 'Changes in the Seasons', marks: 2, pct: '8%', slots: 'Q2(a) Obj • Q4(b) Essay', audioKey: 'sci_ch2',
    facts: [
      '<strong>Luffa/Tomato:</strong> Sprouts in warm summer → yellow flowers → brown fruits & withers in winter, leaving <strong>seeds</strong>.',
      '<strong>Cold-Blooded:</strong> Lizards, snakes, and frogs enter <strong>hibernation</strong> underground in winter.',
      '<strong>Migration:</strong> Flamingos and ducks fly to warm Egypt in winter.'
    ],
    enrichment: '<strong>Egypt Enrichment:</strong> <strong>Fennec fox</strong> giant ears act as cooling radiators. Loose <strong>galabeya</strong> robes use air convection.',
    examTip: 'Contrast hibernation (sleeping underground) with migration (flying to warm Egypt).',
    mindMap: {
      center: 'Seasons &\nLife', color: '#d97706',
      nodes: [
        { icon: '🌻', term: 'Luffa Cycle', color: '#16a34a', def: 'Sprouts in warm summer, makes yellow flowers, then turns brown & withers in winter leaving seeds.', hook: 'Seeds survive winter for next summer!' },
        { icon: '🦎', term: 'Hibernation', color: '#0284c7', def: 'Winter resting state underground or in rock crevices for cold-blooded animals (lizards, snakes, frogs).', hook: 'Safe sleep until spring warmth returns.' },
        { icon: '🦩', term: 'Migration', color: '#7c3aed', def: 'Seasonal flight of birds (flamingos, ducks) to warm places like Egypt in winter.', hook: 'Flying south for warmth & food!' },
        { icon: '🦊', term: 'Fennec Fox', color: '#d97706', def: 'Desert fox whose giant ears release heat like radiators; hairy paws block hot sand.', hook: 'Built-in desert air conditioner!' },
        { icon: '🌡️', term: 'Cold-Blooded', color: '#0d9488', def: 'Active when warm, slow when cold — includes lizards, snakes, and frogs.', hook: 'Activity depends on outside weather.' },
        { icon: '👘', term: 'Galabeya', color: '#e11d48', def: 'Loose Egyptian robe using air convection so warm air escapes and keeps you cool.', hook: 'Loose airflow beats tight clothes!' }
      ]
    }
  },
  {
    id: 3, title: 'Conditions for Germination', marks: 3, pct: '16%', slots: 'Q1(b) Essay • Q3(a) Obj • Q4(b) Essay', audioKey: 'sci_ch3',
    facts: [
      'Seed has tiny <strong>embryo</strong> + 2 <strong>cotyledons</strong> storing <strong>starch</strong>.',
      '<strong>Iodine solution</strong> turns starch <strong>blue-black</strong>!',
      '<strong>3 Conditions:</strong> <strong>Water</strong>, <strong>Air</strong>, and <strong>Appropriate temperature</strong>. NO sunlight/fertilizer needed to sprout!',
      '<strong>Fair Test:</strong> Change ONLY ONE condition, keep others identical.'
    ],
    enrichment: 'Wheat, sunflower, chickpea, cotton, date palm, and corn seeds all feed their embryo with stored nutrients.',
    examTip: 'Submerged seeds fail because they lack AIR, not water!',
    mindMap: {
      center: 'Seed\nGermination', color: '#16a34a',
      nodes: [
        { icon: '🌱', term: 'Embryo', color: '#16a34a', def: 'Tiny baby plant inside a seed that grows into root, stem, and leaves.', hook: 'Packed suitcase carrying a baby plant!' },
        { icon: '🥜', term: 'Cotyledons', color: '#d97706', def: 'Two seed leaves storing starch food to feed the sprouting embryo.', hook: 'Built-in lunchbox inside the seed!' },
        { icon: '🧪', term: 'Iodine Test', color: '#4f46e5', def: 'Indicator test: iodine solution turns BLUE-BLACK when it touches starch.', hook: 'Starch + Iodine = Blue-Black!' },
        { icon: '💧', term: 'Water', color: '#0284c7', def: 'Condition #1: softens the seed coat and wakes up the resting embryo.', hook: 'Dry cotton = NO sprouting.' },
        { icon: '💨', term: 'Air (Oxygen)', color: '#0d9488', def: 'Condition #2: seeds underwater fail because water blocks air!', hook: 'Even seeds need to breathe.' },
        { icon: '⚖️', term: 'Fair Test', color: '#e11d48', def: 'Experiment changing ONLY ONE variable while keeping everything else the same.', hook: 'Change 1 thing only!' }
      ]
    }
  },
  {
    id: 4, title: 'Conditions for Growth', marks: 2, pct: '8%', slots: 'Q1(b) Essay • Q3(a) Obj', audioKey: 'sci_ch4',
    facts: [
      'After leaves open, plants need <strong>Sunlight</strong> and <strong>Fertilizer</strong>.',
      '<strong>With Sunlight:</strong> Dark green leaves, thick strong stems.',
      '<strong>Without Sunlight:</strong> Yellowish leaves, thin long weak stems.',
      '<strong>Fertilizer:</strong> Adds nutrients for bigger, taller, stronger growth.'
    ],
    enrichment: '3,000-yr-old pyramid wheat seeds kept their starch due to dry air. <strong>Nile silt</strong> is a natural fertilizer.',
    examTip: 'Germination = Water+Air+Warmth. Growth adds Sunlight+Fertilizer.',
    mindMap: {
      center: 'Plant\nGrowth', color: '#15803d',
      nodes: [
        { icon: '☀️', term: 'Sunlight', color: '#d97706', def: 'Energy source needed AFTER germination so open leaves can make food.', hook: 'Sunlight = plant kitchen power!' },
        { icon: '🌿', term: 'Healthy Plant', color: '#16a34a', def: 'Gets sunlight → dark green leaves and thick, strong stems.', hook: 'Strong green superhero!' },
        { icon: '🥀', term: 'No-Light Plant', color: '#ca8a04', def: 'Kept in darkness → yellowish leaves and thin, long, weak stems.', hook: 'Pale and stretching weakly.' },
        { icon: '🧴', term: 'Fertilizer', color: '#0284c7', def: 'Adds nutrients and minerals so stems & leaves grow bigger and taller.', hook: 'Vitamins for growing plants!' },
        { icon: '🏞️', term: 'Nile Silt', color: '#0d9488', def: "Rich natural mud brought by Egypt's Nile River acting as natural fertilizer.", hook: "Egypt's gift for fertile farms!" },
        { icon: '🏛️', term: 'Pyramid Wheat', color: '#7c3aed', def: "3,000-yr-old seeds kept starch because Egypt's dry air prevented germination.", hook: 'No water = long sleep!' }
      ]
    }
  },
  {
    id: 5, title: 'From Flower to Fruit', marks: 2, pct: '12%', slots: 'Q1(b) Essay • Q3(b) Essay', audioKey: 'sci_ch5',
    facts: [
      '<strong>Male flower:</strong> Stamen producing yellow pollen. <strong>Female flower:</strong> Pistil + swelling that becomes fruit.',
      '<strong>Pollination:</strong> Bees carry pollen to female pistil tip; unpollinated flowers turn yellow & fall off.',
      '<strong>Microscope:</strong> Lowest power first, focus moving <strong>away</strong>, image is upside down & reversed.',
      '<strong>Total Power:</strong> Eyepiece × Objective (10× × 40× = 400×).'
    ],
    enrichment: 'Lower cover glass slowly at an angle to prevent air bubbles, and blot extra water.',
    examTip: 'Multiply lens powers — NEVER add them!',
    mindMap: {
      center: 'Flower to\nFruit', color: '#ca8a04',
      nodes: [
        { icon: '🌼', term: 'Male Stamen', color: '#d97706', def: 'Part of male flower producing powdery yellow pollen grains.', hook: 'Male = Stamen makes Pollen.' },
        { icon: '🍑', term: 'Female Pistil', color: '#16a34a', def: 'Female flower part with sticky tip and SWELLING at base that grows into fruit.', hook: 'Swelling = future fruit!' },
        { icon: '🐝', term: 'Pollination', color: '#e11d48', def: 'Transfer of yellow pollen from male stamen to female pistil tip.', hook: 'Paper bag blocks pollen = NO fruit!' },
        { icon: '🔍', term: 'Low Power First', color: '#0284c7', def: 'Start microscope viewing at lowest magnification for widest, brightest view.', hook: 'Easy to find your object!' },
        { icon: '🙃', term: 'Reversed Image', color: '#7c3aed', def: 'Microscope flips the image upside down & left-to-right reversed.', hook: 'Move slide same way image shifts!' },
        { icon: '✖️', term: 'Total Power', color: '#0d9488', def: 'Eyepiece × Objective (e.g., 10× × 40× = 400×).', hook: 'Always MULTIPLY!' }
      ]
    }
  },
  {
    id: 6, title: 'Human Growth and Reproduction', marks: 2, pct: '9%', slots: 'Q2(b) Essay • Q4(a) Obj', audioKey: 'sci_ch6',
    facts: [
      '<strong>5 Stages:</strong> Infancy → Childhood → Youth → Adulthood → Old age.',
      'Baby develops ~<strong>9 months</strong> inside mother before birth.',
      'Inherit features from BOTH parents.',
      '<strong>3 Daily Keys:</strong> Healthy diet, enough sleep, proper exercise.'
    ],
    enrichment: 'During childhood, bones & muscles grow steadily while learning to walk, talk, read, and write.',
    examTip: 'Sleep rests the brain & builds body; exercise strengthens heart & muscles.',
    mindMap: {
      center: 'Human\nGrowth', color: '#7c3aed',
      nodes: [
        { icon: '🤰', term: '9 Months', color: '#e11d48', def: 'Time a human baby develops inside its mother before birth.', hook: 'Starts with total care from mom.' },
        { icon: '📈', term: '5 Life Stages', color: '#7c3aed', def: 'Infancy → Childhood → Youth → Adulthood → Old age.', hook: 'Exact lifelong order!' },
        { icon: '🧬', term: 'Inheritance', color: '#4f46e5', def: 'Passing physical traits from BOTH mother and father to children.', hook: 'Unique blend of both parents!' },
        { icon: '🥗', term: 'Healthy Diet', color: '#16a34a', def: 'Milk and washed fruits/vegetables supply building nutrients.', hook: 'Good fuel = strong bones.' },
        { icon: '😴', term: 'Enough Sleep', color: '#0284c7', def: 'Rests the brain and lets your body repair and grow stronger.', hook: 'Grow while you sleep!' },
        { icon: '🏃', term: 'Exercise', color: '#d97706', def: 'Regular movement that strengthens the HEART and MUSCLES.', hook: 'Strong engine every day!' }
      ]
    }
  },
  {
    id: 7, title: 'Animal Growth and Reproduction', marks: 2, pct: '9%', slots: 'Q2(b) Essay • Q4(a) Obj', audioKey: 'sci_ch7',
    facts: [
      "<strong>Gives Birth:</strong> Mammals (cats, camels) feed babies mother's milk.",
      '<strong>Lays Eggs:</strong> Chickens, snakes, frogs, fish lay eggs that hatch.',
      'Fish release <strong>huge numbers of eggs</strong> so plenty survive!',
      'Egypt protects wildlife in <strong>Ras Mohammed</strong> & <strong>White Desert</strong> reserves.'
    ],
    enrichment: 'Fur/milk = Give birth. Scales/feathers/water eggs = Lay eggs.',
    examTip: 'Fish lay huge numbers of eggs so enough survive dangers in the water.',
    mindMap: {
      center: 'Animal\nLife', color: '#0284c7',
      nodes: [
        { icon: '🐱', term: 'Gives Birth', color: '#e11d48', def: "Mammals (cats, camels) carry live young and feed mother's milk.", hook: 'Babies resemble parents!' },
        { icon: '🥚', term: 'Lays Eggs', color: '#d97706', def: 'Chickens, snakes, frogs, and fish lay eggs that later hatch.', hook: 'Feathers or scales = eggs!' },
        { icon: '🐟', term: 'Many Fish Eggs', color: '#0284c7', def: 'Fish release thousands of eggs so plenty survive predators in water.', hook: 'More eggs = more survivors!' },
        { icon: '🐣', term: 'Hatching', color: '#16a34a', def: 'When a baby animal breaks out of its egg once fully developed.', hook: 'Shell opens → new life!' },
        { icon: '🪸', term: 'Ras Mohammed', color: '#0d9488', def: 'Egyptian marine nature reserve protecting coral reefs & sea life.', hook: 'Protecting Red Sea treasures!' },
        { icon: '🏜️', term: 'White Desert', color: '#7c3aed', def: 'Egyptian national park preserving rare desert wildlife & landscapes.', hook: 'Safe home for desert species!' }
      ]
    }
  },
  {
    id: 8, title: 'Changes in Weather', marks: 2, pct: '12%', slots: 'Q2(b) Essay • Q4(b) Essay', audioKey: 'sci_ch8',
    facts: [
      '<strong>Cloud Cover (0–8):</strong> 0–6 = Sunny • 7–8 = Cloudy (rain/snow overrides!).',
      'Clouds usually move <strong>West → East</strong>.',
      'Use a <strong>fixed reference point</strong> (building/tower), NOT a moving car!',
      '<strong>Meteosat</strong> (~35,800 km) & <strong>weather radar</strong> (rain 1–3 hrs ahead).'
    ],
    enrichment: '<strong>Khamsin:</strong> Hot, dry, dusty spring sandstorms across Egypt.',
    examTip: 'Dark clouds approaching from the WEST = weather gets worse!',
    mindMap: {
      center: 'Weather\nChanges', color: '#0369a1',
      nodes: [
        { icon: '⛅', term: 'Cloud Cover 0–8', color: '#d97706', def: '0–6 = Sunny, 7–8 = Cloudy. Heavy rain or snow ALWAYS overrides it!', hook: 'Check for rain first!' },
        { icon: '🧭', term: 'West → East', color: '#0284c7', def: 'General direction clouds travel in Egypt and Japan.', hook: "Look WEST for what's coming!" },
        { icon: '🏢', term: 'Reference Point', color: '#0f766e', def: 'Fixed landmark (building, tower, tree) for tracking true cloud movement.', hook: 'NEVER use a moving car!' },
        { icon: '🛰️', term: 'Meteosat', color: '#4f46e5', def: 'Satellite ~35,800 km up; white areas in its photos are clouds.', hook: 'Eye in space watching sky!' },
        { icon: '📡', term: 'Weather Radar', color: '#7c3aed', def: 'Uses radio waves to detect rain 1 to 3 hours ahead.', hook: 'Short-term rain warning!' },
        { icon: '🌪️', term: 'Khamsin', color: '#e11d48', def: 'Hot, dry, dusty sandstorm winds in Egypt during spring.', hook: 'Famous Egyptian spring wind!' }
      ]
    }
  },
  {
    id: 9, title: 'Water Cycle', marks: 2, pct: '12%', slots: 'Q2(b) Essay • Q3(b) Essay', audioKey: 'sci_ch9',
    facts: [
      '<strong>Evaporation:</strong> Liquid water → invisible water vapor. Faster when hot, sunny, windy.',
      '<strong>Condensation:</strong> Invisible vapor cools → liquid droplets (cold glass, foggy window).',
      '<strong>Cycle:</strong> Sea → evaporate → condense (clouds) → rain → river → sea!'
    ],
    enrichment: 'Cool desert nights create dew on plants. <strong>Aswan High Dam</strong> stores Nile water for farming & electricity.',
    examTip: 'Water vapor is INVISIBLE — visible clouds/steam are tiny liquid droplets!',
    mindMap: {
      center: 'Water\nCycle', color: '#0284c7',
      nodes: [
        { icon: '☀️', term: 'Evaporation', color: '#d97706', def: 'Liquid water → invisible vapor. Faster when hot, sunny, and windy!', hook: 'Sun lifts water skyward.' },
        { icon: '👻', term: 'Water Vapor', color: '#0d9488', def: 'Gas form of water — COMPLETELY INVISIBLE floating in air.', hook: "Can't see it? It's vapor!" },
        { icon: '🧊', term: 'Condensation', color: '#4f46e5', def: 'Vapor cools back into liquid droplets (ice glass outside, foggy windows).', hook: 'Cold surface catches vapor!' },
        { icon: '🌧️', term: 'Clouds & Rain', color: '#0284c7', def: 'Rising vapor cools into clouds and falls back to land as rain.', hook: 'What goes up rains down!' },
        { icon: '🫙', term: 'Covered Beaker', color: '#7c3aed', def: 'Cover traps evaporating vapor inside so water level stays high.', hook: 'Classic fair-test trick!' },
        { icon: '🌊', term: 'Aswan High Dam', color: '#16a34a', def: 'Egyptian dam storing Nile water for farming and electricity.', hook: 'Smart water management!' }
      ]
    }
  }
];

export const EXAM_SLOT_BLUEPRINT = [
  { sec: 'Q1 (a) — Objective • Ch 1', ch: 1, kind: 'obj' },
  { sec: 'Q1 (b) — Short Essay • Ch 3', ch: 3, kind: 'essay' },
  { sec: 'Q1 (b) — Short Essay • Ch 4', ch: 4, kind: 'essay' },
  { sec: 'Q1 (b) — Short Essay • Ch 5', ch: 5, kind: 'essay' },
  { sec: 'Q1 (b) — Short Essay • Ch 1', ch: 1, kind: 'essay' },
  { sec: 'Q2 (a) — Objective • Ch 2', ch: 2, kind: 'obj' },
  { sec: 'Q2 (b) — Short Essay • Ch 6', ch: 6, kind: 'essay' },
  { sec: 'Q2 (b) — Short Essay • Ch 7', ch: 7, kind: 'essay' },
  { sec: 'Q2 (b) — Short Essay • Ch 8', ch: 8, kind: 'essay' },
  { sec: 'Q2 (b) — Short Essay • Ch 9', ch: 9, kind: 'essay' },
  { sec: 'Q3 (a) — Objective • Ch 3', ch: 3, kind: 'obj' },
  { sec: 'Q3 (a) — Objective • Ch 4', ch: 4, kind: 'obj' },
  { sec: 'Q3 (b) — Short Essay • Ch 1', ch: 1, kind: 'essay' },
  { sec: 'Q3 (b) — Short Essay • Ch 5', ch: 5, kind: 'essay' },
  { sec: 'Q3 (b) — Short Essay • Ch 9', ch: 9, kind: 'essay' },
  { sec: 'Q4 (a) — Objective • Ch 6', ch: 6, kind: 'obj' },
  { sec: 'Q4 (a) — Objective • Ch 7', ch: 7, kind: 'obj' },
  { sec: 'Q4 (b) — Short Essay • Ch 2', ch: 2, kind: 'essay' },
  { sec: 'Q4 (b) — Short Essay • Ch 3', ch: 3, kind: 'essay' },
  { sec: 'Q4 (b) — Short Essay • Ch 8', ch: 8, kind: 'essay' }
] as const;

export interface ShopItem {
  id: string;
  cat: 'outfit' | 'hat' | 'trail' | 'robo';
  name: string;
  icon: string;
  color: string;
  accent?: string;
  cost: number;
  cur: 'coins' | 'gems';
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'explorer', cat: 'outfit', name: 'Cyan Explorer', icon: '👕', color: '#00b8ff', accent: '#ffd13b', cost: 0, cur: 'coins' },
  { id: 'solar', cat: 'outfit', name: 'Solar Hero', icon: '🦸', color: '#ff6b2b', accent: '#ffe566', cost: 80, cur: 'coins' },
  { id: 'galaxy', cat: 'outfit', name: 'Galaxy Armor', icon: '🌌', color: '#6c3bff', accent: '#00f0ff', cost: 150, cur: 'coins' },
  { id: 'pharaoh', cat: 'outfit', name: 'Pharaoh Gold', icon: '🏺', color: '#f5b700', accent: '#00a896', cost: 12, cur: 'gems' },
  { id: 'mint', cat: 'outfit', name: 'Mint Ninja', icon: '🥷', color: '#16db93', accent: '#1b2540', cost: 120, cur: 'coins' },
  { id: 'pinkstar', cat: 'outfit', name: 'Pop Star', icon: '⭐', color: '#ff4fa3', accent: '#fff066', cost: 10, cur: 'gems' },
  { id: 'cap', cat: 'hat', name: 'Cool Cap', icon: '🧢', color: '#ff4fa3', cost: 0, cur: 'coins' },
  { id: 'goggles', cat: 'hat', name: 'Lab Goggles', icon: '🥽', color: '#00d4ff', cost: 60, cur: 'coins' },
  { id: 'astro', cat: 'hat', name: 'Astro Helmet', icon: '👨‍🚀', color: '#e6f7ff', cost: 140, cur: 'coins' },
  { id: 'crown', cat: 'hat', name: 'Gold Crown', icon: '👑', color: '#ffd13b', cost: 15, cur: 'gems' },
  { id: 'wizard', cat: 'hat', name: 'Star Hat', icon: '🧙', color: '#7c4dff', cost: 110, cur: 'coins' },
  { id: 'sparkle', cat: 'trail', name: 'Star Dust', icon: '✨', color: '#ffd13b', cost: 0, cur: 'coins' },
  { id: 'rainbow', cat: 'trail', name: 'Rainbow', icon: '🌈', color: '#ff4fa3', cost: 90, cur: 'coins' },
  { id: 'bubbles', cat: 'trail', name: 'Aqua Bubbles', icon: '🫧', color: '#00d4ff', cost: 75, cur: 'coins' },
  { id: 'neon', cat: 'trail', name: 'Hyper Bolt', icon: '⚡', color: '#16db93', cost: 10, cur: 'gems' },
  { id: 'sky', cat: 'robo', name: 'Classic Sky', icon: '🤖', color: '#38bdf8', cost: 0, cur: 'coins' },
  { id: 'goldbot', cat: 'robo', name: 'Golden Bot', icon: '🥇', color: '#ffd13b', cost: 100, cur: 'coins' },
  { id: 'cyberpink', cat: 'robo', name: 'Cyber Pink', icon: '💖', color: '#ff4fa3', cost: 100, cur: 'coins' },
  { id: 'emerald', cat: 'robo', name: 'Emerald AI', icon: '💚', color: '#16db93', cost: 8, cur: 'gems' }
];

export function getShopItem(cat: ShopItem['cat'], id: string): ShopItem {
  return SHOP_ITEMS.find((x) => x.cat === cat && x.id === id) || SHOP_ITEMS.find((x) => x.cat === cat)!;
}

export interface QuestDef {
  id: string;
  label: string;
  target: number;
  prog: (s: GameState) => number;
  rewardCoins: number;
  rewardGems: number;
}

export const QUESTS: QuestDef[] = [
  { id: 'q_orbs', label: 'Collect 5 Plaza Coins', target: 5, prog: (s) => s.collectedOrbs, rewardCoins: 60, rewardGems: 5 },
  { id: 'q_match', label: 'Win a Match Game', target: 1, prog: (s) => Object.keys(s.matchDone).length, rewardCoins: 75, rewardGems: 6 },
  { id: 'q_quiz', label: 'Answer 5 Questions', target: 5, prog: (s) => s.answeredCount, rewardCoins: 80, rewardGems: 8 },
  { id: 'q_shop', label: 'Visit Style Shop', target: 1, prog: (s) => s.shopVisits, rewardCoins: 40, rewardGems: 4 },
  { id: 'q_blitz', label: 'Play 60s Blitz Arena', target: 1, prog: (s) => s.blitzRuns, rewardCoins: 90, rewardGems: 10 }
];

export interface StationDef {
  id: string;
  kind: 'chapter' | 'blitz' | 'exam' | 'shop';
  chId?: number;
  x: number;
  y: number;
  r: number;
  icon: string;
  title: string;
  short: string;
  color: string;
  roof: string;
}

export const WORLD_W = 2400;
export const WORLD_H = 1750;
export const CENTER_X = WORLD_W / 2;
export const CENTER_Y = WORLD_H / 2;
export const SCALE_3D = 1 / 20;

export function to3D(lx: number, ly: number): { x: number; z: number } {
  return { x: (lx - CENTER_X) * SCALE_3D, z: (ly - CENTER_Y) * SCALE_3D };
}

export const CH_META = [
  { id: 1, icon: '💪', color: '#ff2e93', roof: '#9d174d', label: 'Bones and Muscles' },
  { id: 2, icon: '🦊', color: '#ff7b00', roof: '#9a3412', label: 'Changes in the Seasons' },
  { id: 3, icon: '🌱', color: '#00bfa5', roof: '#0f766e', label: 'Conditions for Germination' },
  { id: 4, icon: '☀️', color: '#00c853', roof: '#166534', label: 'Conditions for Growth' },
  { id: 5, icon: '🌼', color: '#ffb300', roof: '#92400e', label: 'From Flower to Fruit' },
  { id: 6, icon: '🧬', color: '#7c3aed', roof: '#4c1d95', label: 'Human Growth and Reproduction' },
  { id: 7, icon: '🪸', color: '#0284c7', roof: '#075985', label: 'Animal Growth and Reproduction' },
  { id: 8, icon: '🛰️', color: '#2563eb', roof: '#1e3a8a', label: 'Changes in Weather' },
  { id: 9, icon: '💧', color: '#0091ea', roof: '#0c4a6e', label: 'Water Cycle' }
];

export const STATIONS: StationDef[] = [
  ...CH_META.map((m, idx): StationDef => {
    const angle = -Math.PI / 2 + (idx / 9) * Math.PI * 2;
    const rx = 800;
    const ry = 540;
    return {
      id: 'ch_' + m.id,
      kind: 'chapter',
      chId: m.id,
      x: CENTER_X + Math.cos(angle) * rx,
      y: CENTER_Y + Math.sin(angle) * ry,
      r: 84,
      icon: m.icon,
      title: `Ch ${m.id}: ${m.label}`,
      short: `CH ${m.id}`,
      color: m.color,
      roof: m.roof
    };
  }),
  { id: 'portal_blitz', kind: 'blitz', x: CENTER_X - 280, y: CENTER_Y - 120, r: 74, icon: '⚡', title: '60s Blitz Arena', short: 'BLITZ', color: '#ff2e93', roof: '#9d174d' },
  { id: 'portal_exam', kind: 'exam', x: CENTER_X + 280, y: CENTER_Y - 120, r: 74, icon: '🏆', title: 'Exam Stadium', short: 'EXAM', color: '#6d28d9', roof: '#3b0764' },
  { id: 'portal_shop', kind: 'shop', x: CENTER_X, y: CENTER_Y + 250, r: 72, icon: '🛍️', title: 'Style Shop', short: 'SHOP', color: '#f59e0b', roof: '#9a3412' }
];

export function isChapterCompleted(state: GameState, chId: number): boolean {
  return (state.chStars[chId] || 0) >= 1;
}

export function isChapterUnlocked(state: GameState, chId: number): boolean {
  if (chId <= 1) return true;
  return isChapterCompleted(state, chId - 1);
}

export function getNextTargetChapter(state: GameState): number {
  for (let i = 1; i <= 9; i++) {
    if (!isChapterCompleted(state, i)) return i;
  }
  return 9;
}

export interface VirtualPlayerDef {
  id: string;
  name: string;
  avatarIcon: string;
  outfitColor: string;
  accentColor: string;
  hat: 'cap' | 'goggles' | 'crown' | 'wizard';
  startScore: number;
  startCh: number;
}

export const VIRTUAL_PLAYERS: VirtualPlayerDef[] = [
  { id: 'vp_maya', name: 'Maya', avatarIcon: '🌟', outfitColor: '#ff2e93', accentColor: '#ffd13b', hat: 'crown', startScore: 45, startCh: 1 },
  { id: 'vp_omar', name: 'Omar', avatarIcon: '🚀', outfitColor: '#00c853', accentColor: '#0f172a', hat: 'goggles', startScore: 35, startCh: 2 },
  { id: 'vp_lina', name: 'Lina', avatarIcon: '🔮', outfitColor: '#7c3aed', accentColor: '#00e5ff', hat: 'wizard', startScore: 55, startCh: 3 },
  { id: 'vp_youssef', name: 'Youssef', avatarIcon: '⚡', outfitColor: '#ff7b00', accentColor: '#ffffff', hat: 'cap', startScore: 30, startCh: 5 }
];

export const CURRICULUM_TIPS: { ch: number; tip: string }[] = [
  { ch: 1, tip: 'Muscles ONLY pull, never push! 💪' },
  { ch: 1, tip: 'Bending arm: biceps contracts, triceps relaxes!' },
  { ch: 1, tip: 'Cartilage cushions bones inside joints! 🦴' },
  { ch: 1, tip: 'Shoulder rotates 360°; elbow bends one way!' },
  { ch: 2, tip: 'Lizards & frogs hibernate underground in winter! 🦎' },
  { ch: 2, tip: 'Flamingos migrate to warm Egypt in winter! 🦩' },
  { ch: 2, tip: 'Fennec fox giant ears cool its body! 🦊' },
  { ch: 3, tip: 'Germination needs Water, Air & Warmth! 🌱' },
  { ch: 3, tip: 'Iodine turns starch BLUE-BLACK! 🧪' },
  { ch: 3, tip: 'Submerged seeds fail: no AIR underwater!' },
  { ch: 4, tip: 'After leaves open, plants need Sunlight & Fertilizer! ☀️' },
  { ch: 4, tip: 'No sunlight = yellowish leaves & weak stems!' },
  { ch: 5, tip: 'Microscope power: Eyepiece × Objective! 🔬' },
  { ch: 5, tip: 'Bees carry yellow pollen from male stamen to pistil! 🐝' },
  { ch: 6, tip: 'Order: Infancy → Childhood → Youth → Adulthood → Old age!' },
  { ch: 6, tip: 'Sleep rests the brain; exercise strengthens the heart! 🏃' },
  { ch: 7, tip: 'Fish lay thousands of eggs so many survive! 🐟' },
  { ch: 7, tip: 'Ras Mohammed & White Desert protect wildlife! 🏜️' },
  { ch: 8, tip: '0–6 clouds = Sunny! 7–8 = Cloudy! ⛅' },
  { ch: 8, tip: 'Clouds move West → East! Use a fixed building! 🛰️' },
  { ch: 9, tip: 'Water vapor is INVISIBLE! Cold glass = Condensation! 💧' },
  { ch: 9, tip: 'Hot, sunny & windy days speed up evaporation! ☀️' }
];

export interface TreeDef {
  x: number;
  y: number;
  s: number;
  hue: string;
}

export const TREES: TreeDef[] = (() => {
  const list: TreeDef[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const dist = i % 2 === 0 ? 1010 : 475;
    const tx = CENTER_X + Math.cos(a) * dist * 1.04;
    const ty = CENTER_Y + Math.sin(a) * dist * 0.72;
    if (Math.hypot(tx - CENTER_X, ty - CENTER_Y) < 190) continue;
    const nearStation = STATIONS.some((s) => Math.hypot(tx - s.x, ty - s.y) < 138);
    if (!nearStation) {
      list.push({ x: tx, y: ty, s: 0.85 + (i % 3) * 0.24, hue: ['#16a34a', '#059669', '#22c55e', '#ec4899'][i % 4] });
    }
  }
  return list;
})();

export function evalKeywords(userText: string, keywords?: string[]): boolean {
  const clean = userText.toLowerCase().trim();
  if (!clean || !keywords || keywords.length === 0) return false;
  return keywords.some((kw) => clean.includes(kw.toLowerCase()));
}
