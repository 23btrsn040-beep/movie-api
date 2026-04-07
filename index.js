const express = require("express");
const app = express();

app.use(express.json());
const API_KEY = "12345";

app.use((req, res, next) => {
  const key = req.query.apiKey;

  if (!key || key !== API_KEY) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid API Key"
    });
  }

  next();
});
// Fake database
let movies = [
  { id: 1, name: "Leo", rating: 8 },
  { id: 2, name: "KGF", rating: 9 }
];

// HOME ROUTE
app.get("/", (req, res) => {
  res.send("Movie API is running 🚀");
});

// ✅ GET all movies (with search + sort)
app.get("/movies", (req, res) => {
  let result = [...movies];

  // SEARCH (by name)
  if (req.query.name) {
    result = result.filter(m =>
      m.name.toLowerCase().includes(req.query.name.toLowerCase())
    );
  }

  // FILTER (rating greater than)
  if (req.query.minRating) {
    result = result.filter(m => m.rating >= parseInt(req.query.minRating));
  }

  // SORT
  if (req.query.sort === "asc") {
    result.sort((a, b) => a.rating - b.rating);
  } else if (req.query.sort === "desc") {
    result.sort((a, b) => b.rating - a.rating);
  }

  res.status(200).json({
    success: true,
    count: result.length,
    data: result
  });
});

// ✅ GET single movie
app.get("/movies/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const movie = movies.find(m => m.id === id);

  if (!movie) {
    return res.status(404).json({ success: false, message: "Movie not found" });
  }

  res.json({ success: true, data: movie });
});

// ✅ POST new movie
app.post("/movies", (req, res) => {
  const { name, rating } = req.body;

  // VALIDATION
  if (!name || !rating) {
    return res.status(400).json({
      success: false,
      message: "Name and rating are required"
    });
  }

  const newMovie = {
    id: movies.length + 1,
    name,
    rating
  };

  movies.push(newMovie);

  res.status(201).json({
    success: true,
    message: "Movie added",
    data: newMovie
  });
});

// ✅ PUT update movie
app.put("/movies/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const movie = movies.find(m => m.id === id);

  if (!movie) {
    return res.status(404).json({ success: false, message: "Movie not found" });
  }

  const { name, rating } = req.body;

  movie.name = name || movie.name;
  movie.rating = rating || movie.rating;

  res.json({
    success: true,
    message: "Movie updated",
    data: movie
  });
});

// ✅ DELETE movie
app.delete("/movies/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const exists = movies.some(m => m.id === id);

  if (!exists) {
    return res.status(404).json({ success: false, message: "Movie not found" });
  }

  movies = movies.filter(m => m.id !== id);

  res.json({
    success: true,
    message: "Movie deleted"
  });
});

// SERVER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
