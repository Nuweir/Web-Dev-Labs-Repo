require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const TMDB_API_KEY = process.env.TMDB_API_KEY;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Helper function to search TMDB and format movie objects
async function searchTMDB(query) {
  const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&include_adult=false`;
  const response = await fetch(url);
  const data = await response.json();

  return (data.results || []).map((m) => ({
    id: m.id,
    title: m.title,
    year: m.release_date ? m.release_date.slice(0, 4) : "N/A",
    overview: m.overview || "No description available.",
    poster_path: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : null
  }));
}

// 1. Search movies endpoint
app.get("/api/movies/search", async (req, res) => {
  try {
    const results = await searchTMDB(req.query.query || "");
    res.json({ results });
  } catch (err) {
    res.status(500).json({ error: "Failed to search movies" });
  }
});

// 2. Preloaded default watchlist movies
app.get("/api/movies/default", async (req, res) => {
  const defaults = [
    { query: "Manchester by the Sea", rating: 5, review: "Comment #1" },
    { query: "The Secret Life of Walter Mitty", rating: 5, review: "Comment #2" },
    { query: "Easy A", rating: 3.5, review: "Comment #3" },
    { query: "Lost in Translation", rating: 4, review: "Comment #4" }
  ];

  try {
    const movies = await Promise.all(
      defaults.map(async (item) => {
        const results = await searchTMDB(item.query);
        return results[0] ? { ...results[0], rating: item.rating, review: item.review } : null;
      })
    );
    res.json({ movies: movies.filter(Boolean) });
  } catch (err) {
    res.status(500).json({ error: "Failed to load default movies" });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "page.html"));
});

app.listen(PORT, () => {
  console.log(`Movie Watchlist server running at http://localhost:${PORT}`);
});
