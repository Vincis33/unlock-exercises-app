-- PROVISIONAL questions: replace with the school's real content.
INSERT INTO exercises (slug, title, description) VALUES ('no-or-not', 'NO or NOT?', 'Choose the correct word to complete each sentence.');
INSERT INTO questions (exercise_id, position, prompt, options_json, correct_index, explanation) VALUES
((SELECT id FROM exercises WHERE slug='no-or-not'),1,'I have ___ time today.','["no","not"]',0,'Use "no" before a noun (no time, no money). "Not" negates verbs, adjectives and adverbs.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),2,'She is ___ at home.','["no","not"]',1,'After the verb "to be", use "not" to make a negative: She is not at home.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),3,'There is ___ milk in the fridge.','["no","not"]',0,'"There is no + noun" means there is none: There is no milk.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),4,'I do ___ like coffee.','["no","not"]',1,'With "do", use "not" before the verb: I do not like coffee.'),
((SELECT id FROM exercises WHERE slug='no-or-not'),5,'He has ___ brothers.','["no","not"]',0,'"No" + noun: He has no brothers (= he does not have any brothers).');
