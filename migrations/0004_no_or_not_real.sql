-- Real NO or NOT? content (replaces provisional questions and test data)
DELETE FROM attempt_answers WHERE question_id IN (SELECT id FROM questions WHERE exercise_id=(SELECT id FROM exercises WHERE slug='no-or-not'));
DELETE FROM attempts WHERE exercise_id=(SELECT id FROM exercises WHERE slug='no-or-not');
DELETE FROM attempt_scores WHERE exercise_id=(SELECT id FROM exercises WHERE slug='no-or-not');
DELETE FROM questions WHERE exercise_id=(SELECT id FROM exercises WHERE slug='no-or-not');
UPDATE exercises SET description='Choose the correct option: NO or NOT?' WHERE slug='no-or-not';
INSERT INTO questions (exercise_id,position,prompt,options_json,correct_index,explanation) VALUES
((SELECT id FROM exercises WHERE slug='no-or-not'),1,'There is ___ milk in the fridge.','["NO","NOT"]',0,'"No" + noun: there is no milk (= none).'),
((SELECT id FROM exercises WHERE slug='no-or-not'),2,'I do ___ like cold days.','["NO","NOT"]',1,'After "do", use "not" before the verb: I do not like.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),3,'We have ___ time to lose.','["NO","NOT"]',0,'"No" + noun: we have no time.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),4,'She is ___ tired.','["NO","NOT"]',1,'After "to be", use "not" before an adjective: She is not tired.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),5,'Do you like coffee? ___, I don''t.','["NO","NOT"]',0,'"No" is the short negative answer to a yes/no question.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),6,'He does ___ work here.','["NO","NOT"]',1,'After "does", use "not" before the verb: He does not work here.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),7,'There is ___ sugar in my coffee.','["NO","NOT"]',0,'"No" + noun: there is no sugar.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),8,'I''m ___ a teacher.','["NO","NOT"]',1,'After "to be", use "not": I am not a teacher.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),9,'We have ___ students today.','["NO","NOT"]',0,'"No" + noun: we have no students.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),10,'She sings, but ___ well.','["NO","NOT"]',1,'"Not" negates adverbs: not well.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),11,'I have ___ money left.','["NO","NOT"]',0,'"No" + noun: I have no money left.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),12,'They are ___ ready.','["NO","NOT"]',1,'After "to be", use "not" before an adjective: not ready.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),13,'There are ___ books on the table.','["NO","NOT"]',0,'"No" + plural noun: there are no books.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),14,'He does ___ like coffee.','["NO","NOT"]',1,'After "does", use "not" before the verb: He does not like.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),15,'There is ___ gas left in the car.','["NO","NOT"]',0,'"No" + noun: there is no gas left.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),16,'This exercise is ___ difficult.','["NO","NOT"]',1,'"Not" negates adjectives: not difficult.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),17,'Do you have any questions? ___, I don''t.','["NO","NOT"]',0,'"No" is the short negative answer to a yes/no question.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),18,'She is ___ the only person here.','["NO","NOT"]',1,'"Not" negates the phrase "the only person".'),
((SELECT id FROM exercises WHERE slug='no-or-not'),19,'There are ___ people in the room.','["NO","NOT"]',0,'"No" + plural noun: there are no people.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),20,'I am ___ hungry.','["NO","NOT"]',1,'After "to be", use "not" before an adjective: I am not hungry.');
