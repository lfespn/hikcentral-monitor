require('dotenv').config();
const express = require('express');
const cors = require('cors');
const HikCentralClient = require('./hikcentral');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Configuration
const hikConfig = {
    appKey: process.env.HIK_APP_KEY,
    appSecret: process.env.HIK_APP_SECRET,
    baseUrl: process.env.HIK_BASE_URL // e.g., https://192.168.1.10:443
};

const hikClient = new HikCentralClient(hikConfig);

// Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

app.post('/api/events', async (req, res) => {
    try {
        const { pageNo, pageSize } = req.body;
        const data = await hikClient.getEvents(pageNo || 1, pageSize || 20);
        res.json(data);
    } catch (error) {
        res.status(500).json({
            error: 'Failed to fetch events',
            details: error.response ? error.response.data : error.message
        });
    }
});

// Photo Proxy - Images from HikCentral are often binary or base64. 
// If base64, we can just pass it through. If binary, we need to handle stream.
app.get('/api/photo/:personId', async (req, res) => {
    try {
        const { personId } = req.params;
        const data = await hikClient.getPersonPhoto(personId);
        // Assuming data returns a URL or Base64. Adjust based on specific API response.
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch photo' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Targeting HikCentral at: ${hikConfig.baseUrl}`);
});
