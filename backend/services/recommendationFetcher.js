const axios = require("axios");

async function fetchRecommendations(token) {
  try {
    const headers = { Authorization: `Bearer ${token}` };

    const [moviesRes, recipesRes] = await Promise.all([
      axios.get("http://localhost:5000/recommendations?category=movies", { headers }),
      axios.get("http://localhost:5000/recommendations?category=recipes", { headers }),
    ]);

    const movies = moviesRes.data.results || [];
    const recipes = recipesRes.data.results || [];

    return [...movies, ...recipes];
  } catch (error) {
    return [];
  }
}

module.exports = { fetchRecommendations };