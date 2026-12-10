-- Update all users without a theme preference or with "system" to "light"
UPDATE users 
SET theme_preference = 'light' 
WHERE theme_preference IS NULL OR theme_preference = 'system';

-- Update the column default for future users
ALTER TABLE users 
ALTER COLUMN theme_preference SET DEFAULT 'light';
