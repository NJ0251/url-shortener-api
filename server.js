const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Placeholder endpoint for the URL shortener
app.post('/api/shorten', (req, res) => {
    res.json({ message: "URL Shortener endpoint is live!" });
});

// Health check endpoint
app.get('/', (req, res) => {
    res.send("API is running smoothly.");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}); 