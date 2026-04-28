const axios = require("axios");

async function fetchNetwork(userId, token) {
  try {
    const response = await axios.get(
      `http://localhost:5143/connections/users/${userId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data.results || [];
  } catch (error) {
    return [];
  }
}

module.exports = { fetchNetwork };