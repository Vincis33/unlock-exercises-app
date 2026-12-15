-- The official result of each participant/exercise is the attempt with the HIGHEST score (ties: the most recent).
ALTER TABLE attempt_scores ADD COLUMN attempt_id TEXT;
UPDATE attempt_scores SET attempt_id = (SELECT a.id FROM attempts a WHERE a.exercise_id = attempt_scores.exercise_id AND a.participant_id = attempt_scores.participant_id AND a.status = 'completed' LIMIT 1)
 WHERE attempt_no = (SELECT MAX(x.attempt_no) FROM attempt_scores x WHERE x.exercise_id = attempt_scores.exercise_id AND x.participant_id = attempt_scores.participant_id);
