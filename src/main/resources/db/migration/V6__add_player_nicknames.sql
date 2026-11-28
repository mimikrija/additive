CREATE FUNCTION random_player_nickname() RETURNS TEXT
LANGUAGE SQL VOLATILE AS $$
    SELECT adjectives[1 + floor(random() * cardinality(adjectives))::INTEGER] || ' ' ||
           animals[1 + floor(random() * cardinality(animals))::INTEGER]
    FROM (VALUES (
        ARRAY['Bold', 'Bright', 'Bubbly', 'Calm', 'Clever', 'Curious', 'Dancing', 'Daring',
              'Friendly', 'Gentle', 'Happy', 'Jolly', 'Kind', 'Lively', 'Playful', 'Quick',
              'Quiet', 'Silly', 'Sleepy', 'Smiling', 'Speedy', 'Sunny', 'Swift', 'Witty'],
        ARRAY['Badger', 'Bear', 'Bunny', 'Cat', 'Deer', 'Dolphin', 'Duck', 'Fox',
              'Frog', 'Gecko', 'Hedgehog', 'Koala', 'Lemur', 'Lynx', 'Otter', 'Owl',
              'Panda', 'Penguin', 'Puffin', 'Quokka', 'Raccoon', 'Seal', 'Squirrel', 'Turtle']
    )) AS names(adjectives, animals)
$$;

ALTER TABLE children ADD COLUMN nickname TEXT NOT NULL DEFAULT random_player_nickname();
