-- Create the database
CREATE DATABASE IF NOT EXISTS museum_db;
USE museum_db;

-- Table 1: artists
CREATE TABLE IF NOT EXISTS artists (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  country VARCHAR(100),
  born_year INT,
  died_year INT
);

-- Table 2: categories
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

-- Table 3: collections (a named group of artifacts e.g. "Renaissance Wing")
CREATE TABLE IF NOT EXISTS collections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT
);

-- Table 4: artifacts (main table)
CREATE TABLE IF NOT EXISTS artifacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  image_url VARCHAR(500),
  year_created INT,
  artist_id INT,
  category_id INT,
  collection_id INT,
  FOREIGN KEY (artist_id) REFERENCES artists(id),
  FOREIGN KEY (category_id) REFERENCES categories(id),
  FOREIGN KEY (collection_id) REFERENCES collections(id)
);

-- Table 5: reviews (visitors can leave a rating and comment on an artifact)
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  artifact_id INT NOT NULL,
  visitor_name VARCHAR(100) NOT NULL,
  rating INT NOT NULL,        -- 1 to 5
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (artifact_id) REFERENCES artifacts(id)
);

-- ------------------------------------------------
-- SEED DATA
-- ------------------------------------------------

INSERT IGNORE INTO artists (id, name, country, born_year, died_year) VALUES
  (1, 'Leonardo da Vinci',  'Italy',  1452, 1519),
  (2, 'Unknown Greek Sculptor', 'Greece', NULL, NULL),
  (3, 'Eugene Delacroix',   'France', 1798, 1863);

INSERT IGNORE INTO categories (id, name) VALUES
  (1, 'Painting'),
  (2, 'Sculpture'),
  (3, 'Decorative Arts');

INSERT IGNORE INTO collections (id, name, description) VALUES
  (1, 'Renaissance Wing',    'Masterpieces from the European Renaissance period.'),
  (2, 'Ancient World',       'Art and sculptures from ancient Greece and Rome.'),
  (3, 'French Romanticism',  'Works from the French Romantic movement.');

INSERT IGNORE INTO artifacts (id, title, description, image_url, year_created, artist_id, category_id, collection_id) VALUES
  (1, 'Mona Lisa',
      'Famous portrait by Leonardo da Vinci, one of the most visited works at the Louvre.',
      'https://upload.wikimedia.org/wikipedia/commons/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg',
      1503, 1, 1, 1),
  (2, 'Venus de Milo',
      'Ancient Greek statue of the goddess Aphrodite, discovered on the island of Milos.',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Front_views_of_the_Venus_de_Milo.jpg/400px-Front_views_of_the_Venus_de_Milo.jpg',
      100, 2, 2, 2),
  (3, 'Liberty Leading the People',
      'Iconic painting of the 1830 July Revolution in France by Eugene Delacroix.',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Eug%C3%A8ne_Delacroix_-_Le_28_Juillet._La_Libert%C3%A9_guidant_le_peuple.jpg/400px-Eug%C3%A8ne_Delacroix_-_Le_28_Juillet._La_Libert%C3%A9_guidant_le_peuple.jpg',
      1830, 3, 1, 3),
  (4, 'Winged Victory of Samothrace',
      'Ancient Greek marble statue representing the goddess Nike.',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Nike_de_Samothrace_8-1852.jpg/400px-Nike_de_Samothrace_8-1852.jpg',
      190, 2, 2, 2),
  (5, 'Islamic Glass Vase',
      'Finely crafted medieval Islamic glass vase from the decorative arts collection.',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Islamic_glass_vessel.jpg/400px-Islamic_glass_vessel.jpg',
      1200, NULL, 3, NULL);

INSERT IGNORE INTO reviews (artifact_id, visitor_name, rating, comment) VALUES
  (1, 'Ahmed',   5, 'Absolutely stunning. The detail in the smile is unreal!'),
  (1, 'Priya',   4, 'Very beautiful but the crowd made it hard to see in person.'),
  (2, 'Carlos',  5, 'One of the most graceful sculptures I have ever seen.'),
  (3, 'Sophie',  5, 'So powerful and emotional. Delacroix was a genius.'),
  (4, 'James',   4, 'Incredible craftsmanship for such an old piece.'),
  (5, 'Fatima',  3, 'Interesting piece but I expected it to be bigger.');
