const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildPage(title, body) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <div class="container">
    ${body}
  </div>
</body>
</html>`;
}

function buildHomePage(artifacts, categories, collections, search, category) {
  const collectionLinks = ['<a href="/">All</a>']
    .concat(collections.map(col => `<a href="/collection/${col.id}">${escapeHtml(col.name)}</a>`))
    .join('');

  const categoryOptions = ['<option value="">All Categories</option>']
    .concat(categories.map(cat => `
      <option value="${cat.id}" ${cat.id == category ? 'selected' : ''}>
        ${escapeHtml(cat.name)}
      </option>`))
    .join('');

  const artifactCards = artifacts.length === 0
    ? '<p>No artifacts found.</p>'
    : `<div class="artifact-list">
      ${artifacts.map(artifact => `
        <div class="artifact-card">
          <img src="${escapeHtml(artifact.image_url || 'https://placehold.co/400x200?text=No+Image')}" alt="${escapeHtml(artifact.title)}" onerror="this.src='https://placehold.co/400x200?text=No+Image'">
          <h3>${escapeHtml(artifact.title)}</h3>
          <p><strong>Category:</strong> ${escapeHtml(artifact.category_name || 'Unknown')}</p>
          <p><strong>Artist:</strong> ${escapeHtml(artifact.artist_name || 'Unknown')}</p>
          <p><strong>Year:</strong> ${escapeHtml(artifact.year_created || 'Unknown')}</p>
          ${artifact.collection_name ? `<p><strong>Collection:</strong> ${escapeHtml(artifact.collection_name)}</p>` : ''}
          <a href="/artifact/${artifact.id}">View Details →</a>
        </div>`).join('')}
    </div>`;

  return buildPage('Museum Home', `
    <h1>🏛️ The Museum</h1>
    <p>Browse artifacts, search by title, or filter by category.</p>
    <div class="collections-bar">
      <strong>Collections:</strong>
      ${collectionLinks}
    </div>
    <form method="get" action="/" class="search-form">
      <input type="text" name="q" placeholder="Search artifacts..." value="${escapeHtml(search)}">
      <select name="category">
        ${categoryOptions}
      </select>
      <button type="submit">Search</button>
    </form>
    ${artifactCards}
  `);
}

function buildCollectionPage(collection, artifacts) {
  const artifactCards = artifacts.length === 0
    ? '<p>No artifacts in this collection yet.</p>'
    : `<div class="artifact-list">
      ${artifacts.map(artifact => `
        <div class="artifact-card">
          <img src="${escapeHtml(artifact.image_url || 'https://placehold.co/400x200?text=No+Image')}" alt="${escapeHtml(artifact.title)}" onerror="this.src='https://placehold.co/400x200?text=No+Image'">
          <h3>${escapeHtml(artifact.title)}</h3>
          <p><strong>Artist:</strong> ${escapeHtml(artifact.artist_name || 'Unknown')}</p>
          <p><strong>Year:</strong> ${escapeHtml(artifact.year_created || 'Unknown')}</p>
          <a href="/artifact/${artifact.id}">View Details →</a>
        </div>`).join('')}
    </div>`;

  return buildPage(collection.name, `
    <a href="/">← Back to Home</a>
    <h1>${escapeHtml(collection.name)}</h1>
    <p>${escapeHtml(collection.description || '')}</p>
    ${artifactCards}
  `);
}

function buildArtifactPage(artifact, reviews, avgRating) {
  const reviewList = reviews.length === 0
    ? '<p>No reviews yet. Be the first!</p>'
    : reviews.map(review => `
        <div class="review-card">
          <strong>${escapeHtml(review.visitor_name)}</strong>
          <span class="stars">${'⭐'.repeat(review.rating)}</span>
          <p>${escapeHtml(review.comment)}</p>
          <small>${new Date(review.created_at).toLocaleDateString()}</small>
        </div>`).join('');

  return buildPage(artifact.title, `
    <a href="/">← Back to Home</a>
    <h1>${escapeHtml(artifact.title)}</h1>
    <img src="${escapeHtml(artifact.image_url || 'https://placehold.co/500x300?text=No+Image')}" alt="${escapeHtml(artifact.title)}" onerror="this.src='https://placehold.co/500x300?text=No+Image'" class="detail-image">
    <table class="detail-table">
      <tr><td><strong>Category</strong></td><td>${escapeHtml(artifact.category_name || 'Unknown')}</td></tr>
      <tr><td><strong>Year Created</strong></td><td>${escapeHtml(artifact.year_created || 'Unknown')}</td></tr>
      ${artifact.artist_name ? `<tr><td><strong>Artist</strong></td><td>${escapeHtml(artifact.artist_name)}${artifact.artist_country ? ' — ' + escapeHtml(artifact.artist_country) : ''}${artifact.artist_born ? ' (' + escapeHtml(artifact.artist_born) + ' – ' + escapeHtml(artifact.artist_died || 'present') + ')' : ''}</td></tr>` : ''}
      ${artifact.collection_name ? `<tr><td><strong>Collection</strong></td><td><a href="/collection/${artifact.collection_id}">${escapeHtml(artifact.collection_name)}</a></td></tr>` : ''}
    </table>
    <h3>Description</h3>
    <p>${escapeHtml(artifact.description || '')}</p>
    <hr>
    <h2>Visitor Reviews ${avgRating ? `<span class="avg-rating">⭐ ${escapeHtml(avgRating)} / 5</span>` : ''}</h2>
    ${reviewList}
    <h3>Leave a Review</h3>
    <form method="post" action="/artifact/${artifact.id}/review" class="review-form">
      <input type="text" name="visitor_name" placeholder="Your name" required>
      <select name="rating" required>
        <option value="">Rating</option>
        <option value="5">⭐⭐⭐⭐⭐ (5)</option>
        <option value="4">⭐⭐⭐⭐ (4)</option>
        <option value="3">⭐⭐⭐ (3)</option>
        <option value="2">⭐⭐ (2)</option>
        <option value="1">⭐ (1)</option>
      </select>
      <textarea name="comment" placeholder="Write your comment..." rows="3"></textarea>
      <button type="submit">Submit Review</button>
    </form>
    <br>
    <a href="/">← Back to Home</a>
  `);
}

app.get('/', async (req, res) => {
  const search = req.query.q || '';
  const category = req.query.category || '';

  const [categories] = await db.query('SELECT * FROM categories');
  const [collections] = await db.query('SELECT * FROM collections');

  let query = `
    SELECT artifacts.*,
           categories.name AS category_name,
           artists.name AS artist_name,
           collections.name AS collection_name
    FROM artifacts
    LEFT JOIN categories ON artifacts.category_id = categories.id
    LEFT JOIN artists ON artifacts.artist_id = artists.id
    LEFT JOIN collections ON artifacts.collection_id = collections.id
    WHERE 1=1
  `;
  const params = [];

  if (search) {
    query += ' AND (artifacts.title LIKE ? OR artifacts.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  if (category) {
    query += ' AND artifacts.category_id = ?';
    params.push(category);
  }

  query += ' ORDER BY artifacts.id';

  const [artifacts] = await db.query(query, params);
  res.send(buildHomePage(artifacts, categories, collections, search, category));
});

app.get('/artifact/:id', async (req, res) => {
  const id = req.params.id;
  const [rows] = await db.query(`
    SELECT artifacts.*,
           categories.name AS category_name,
           artists.name AS artist_name,
           artists.country AS artist_country,
           artists.born_year AS artist_born,
           artists.died_year AS artist_died,
           collections.name AS collection_name,
           collections.description AS collection_desc
    FROM artifacts
    LEFT JOIN categories ON artifacts.category_id = categories.id
    LEFT JOIN artists ON artifacts.artist_id = artists.id
    LEFT JOIN collections ON artifacts.collection_id = collections.id
    WHERE artifacts.id = ?
  `, [id]);

  if (rows.length === 0) {
    return res.send(buildPage('Artifact Not Found', '<p>Artifact not found.</p><a href="/">← Back to Home</a>'));
  }

  const [reviews] = await db.query('SELECT * FROM reviews WHERE artifact_id = ? ORDER BY created_at DESC', [id]);
  const avgRating = reviews.length ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : null;
  res.send(buildArtifactPage(rows[0], reviews, avgRating));
});

app.post('/artifact/:id/review', async (req, res) => {
  const id = req.params.id;
  const visitorName = req.body.visitor_name;
  const rating = parseInt(req.body.rating, 10);
  const comment = req.body.comment;

  if (!visitorName || !rating || rating < 1 || rating > 5) {
    return res.send(buildPage('Invalid Review', '<p>Invalid review. Please go back and fill in all fields.</p><a href="/">← Back to Home</a>'));
  }

  await db.query('INSERT INTO reviews (artifact_id, visitor_name, rating, comment) VALUES (?, ?, ?, ?)', [id, visitorName, rating, comment]);
  res.redirect(`/artifact/${id}`);
});

app.get('/collection/:id', async (req, res) => {
  const id = req.params.id;
  const [collRows] = await db.query('SELECT * FROM collections WHERE id = ?', [id]);

  if (collRows.length === 0) {
    return res.send(buildPage('Collection Not Found', '<p>Collection not found.</p><a href="/">← Back to Home</a>'));
  }

  const [artifacts] = await db.query(`
    SELECT artifacts.*, artists.name AS artist_name
    FROM artifacts
    LEFT JOIN artists ON artifacts.artist_id = artists.id
    WHERE artifacts.collection_id = ?
  `, [id]);

  res.send(buildCollectionPage(collRows[0], artifacts));
});

app.listen(3000, () => {
  console.log('Museum website running at http://localhost:3000');
});
