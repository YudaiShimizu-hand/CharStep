-- Initial characters (5 starter characters)
INSERT INTO characters (id, name, description, rarity, element, is_initial) VALUES
  ('11111111-1111-1111-1111-111111111111', 'ヒヨコ', '元気いっぱいの小さなヒヨコ。毎日の積み上げで大きく成長するよ！', 1, 'fire', TRUE),
  ('22222222-2222-2222-2222-222222222222', 'ネコ', 'のんびり屋さんのネコ。でも目標に向かってコツコツ頑張る！', 1, 'earth', TRUE),
  ('33333333-3333-3333-3333-333333333333', 'イヌ', '忠実で元気なイヌ。あなたと一緒に走り続けるよ！', 1, 'wind', TRUE),
  ('44444444-4444-4444-4444-444444444444', 'ウサギ', 'ぴょんぴょん跳ねるウサギ。小さな一歩も大きな飛躍に！', 1, 'water', TRUE),
  ('55555555-5555-5555-5555-555555555555', 'クマ', 'のんびりだけど力持ちのクマ。コツコツ頑張る姿を見守るよ！', 1, 'earth', TRUE);

-- Character levels for ヒヨコ (Chick)
INSERT INTO character_levels (character_id, level, image_url, required_exp, is_evolved) VALUES
  ('11111111-1111-1111-1111-111111111111', 1, '/assets/characters/chick/level1.png', 0, FALSE),
  ('11111111-1111-1111-1111-111111111111', 2, '/assets/characters/chick/level2.png', 100, FALSE),
  ('11111111-1111-1111-1111-111111111111', 3, '/assets/characters/chick/level3.png', 300, FALSE),
  ('11111111-1111-1111-1111-111111111111', 4, '/assets/characters/chick/level4.png', 600, FALSE),
  ('11111111-1111-1111-1111-111111111111', 5, '/assets/characters/chick/level5.png', 1000, FALSE),
  ('11111111-1111-1111-1111-111111111111', 6, '/assets/characters/chick/level6.png', 1500, TRUE),
  ('11111111-1111-1111-1111-111111111111', 7, '/assets/characters/chick/level7.png', 2100, TRUE),
  ('11111111-1111-1111-1111-111111111111', 8, '/assets/characters/chick/level8.png', 2800, TRUE),
  ('11111111-1111-1111-1111-111111111111', 9, '/assets/characters/chick/level9.png', 3600, TRUE),
  ('11111111-1111-1111-1111-111111111111', 10, '/assets/characters/chick/level10.png', 4500, TRUE);

-- Character levels for ネコ (Cat)
INSERT INTO character_levels (character_id, level, image_url, required_exp, is_evolved) VALUES
  ('22222222-2222-2222-2222-222222222222', 1, '/assets/characters/cat/level1.png', 0, FALSE),
  ('22222222-2222-2222-2222-222222222222', 2, '/assets/characters/cat/level2.png', 100, FALSE),
  ('22222222-2222-2222-2222-222222222222', 3, '/assets/characters/cat/level3.png', 300, FALSE),
  ('22222222-2222-2222-2222-222222222222', 4, '/assets/characters/cat/level4.png', 600, FALSE),
  ('22222222-2222-2222-2222-222222222222', 5, '/assets/characters/cat/level5.png', 1000, FALSE),
  ('22222222-2222-2222-2222-222222222222', 6, '/assets/characters/cat/level6.png', 1500, TRUE),
  ('22222222-2222-2222-2222-222222222222', 7, '/assets/characters/cat/level7.png', 2100, TRUE),
  ('22222222-2222-2222-2222-222222222222', 8, '/assets/characters/cat/level8.png', 2800, TRUE),
  ('22222222-2222-2222-2222-222222222222', 9, '/assets/characters/cat/level9.png', 3600, TRUE),
  ('22222222-2222-2222-2222-222222222222', 10, '/assets/characters/cat/level10.png', 4500, TRUE);

-- Character levels for イヌ (Dog)
INSERT INTO character_levels (character_id, level, image_url, required_exp, is_evolved) VALUES
  ('33333333-3333-3333-3333-333333333333', 1, '/assets/characters/dog/level1.png', 0, FALSE),
  ('33333333-3333-3333-3333-333333333333', 2, '/assets/characters/dog/level2.png', 100, FALSE),
  ('33333333-3333-3333-3333-333333333333', 3, '/assets/characters/dog/level3.png', 300, FALSE),
  ('33333333-3333-3333-3333-333333333333', 4, '/assets/characters/dog/level4.png', 600, FALSE),
  ('33333333-3333-3333-3333-333333333333', 5, '/assets/characters/dog/level5.png', 1000, FALSE),
  ('33333333-3333-3333-3333-333333333333', 6, '/assets/characters/dog/level6.png', 1500, TRUE),
  ('33333333-3333-3333-3333-333333333333', 7, '/assets/characters/dog/level7.png', 2100, TRUE),
  ('33333333-3333-3333-3333-333333333333', 8, '/assets/characters/dog/level8.png', 2800, TRUE),
  ('33333333-3333-3333-3333-333333333333', 9, '/assets/characters/dog/level9.png', 3600, TRUE),
  ('33333333-3333-3333-3333-333333333333', 10, '/assets/characters/dog/level10.png', 4500, TRUE);

-- Character levels for ウサギ (Rabbit)
INSERT INTO character_levels (character_id, level, image_url, required_exp, is_evolved) VALUES
  ('44444444-4444-4444-4444-444444444444', 1, '/assets/characters/rabbit/level1.png', 0, FALSE),
  ('44444444-4444-4444-4444-444444444444', 2, '/assets/characters/rabbit/level2.png', 100, FALSE),
  ('44444444-4444-4444-4444-444444444444', 3, '/assets/characters/rabbit/level3.png', 300, FALSE),
  ('44444444-4444-4444-4444-444444444444', 4, '/assets/characters/rabbit/level4.png', 600, FALSE),
  ('44444444-4444-4444-4444-444444444444', 5, '/assets/characters/rabbit/level5.png', 1000, FALSE),
  ('44444444-4444-4444-4444-444444444444', 6, '/assets/characters/rabbit/level6.png', 1500, TRUE),
  ('44444444-4444-4444-4444-444444444444', 7, '/assets/characters/rabbit/level7.png', 2100, TRUE),
  ('44444444-4444-4444-4444-444444444444', 8, '/assets/characters/rabbit/level8.png', 2800, TRUE),
  ('44444444-4444-4444-4444-444444444444', 9, '/assets/characters/rabbit/level9.png', 3600, TRUE),
  ('44444444-4444-4444-4444-444444444444', 10, '/assets/characters/rabbit/level10.png', 4500, TRUE);

-- Character levels for クマ (Bear)
INSERT INTO character_levels (character_id, level, image_url, required_exp, is_evolved) VALUES
  ('55555555-5555-5555-5555-555555555555', 1, '/assets/characters/bear/level1.png', 0, FALSE),
  ('55555555-5555-5555-5555-555555555555', 2, '/assets/characters/bear/level2.png', 100, FALSE),
  ('55555555-5555-5555-5555-555555555555', 3, '/assets/characters/bear/level3.png', 300, FALSE),
  ('55555555-5555-5555-5555-555555555555', 4, '/assets/characters/bear/level4.png', 600, FALSE),
  ('55555555-5555-5555-5555-555555555555', 5, '/assets/characters/bear/level5.png', 1000, FALSE),
  ('55555555-5555-5555-5555-555555555555', 6, '/assets/characters/bear/level6.png', 1500, TRUE),
  ('55555555-5555-5555-5555-555555555555', 7, '/assets/characters/bear/level7.png', 2100, TRUE),
  ('55555555-5555-5555-5555-555555555555', 8, '/assets/characters/bear/level8.png', 2800, TRUE),
  ('55555555-5555-5555-5555-555555555555', 9, '/assets/characters/bear/level9.png', 3600, TRUE),
  ('55555555-5555-5555-5555-555555555555', 10, '/assets/characters/bear/level10.png', 4500, TRUE);
