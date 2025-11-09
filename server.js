const express = require('express');
const path = require('path');
const NodeCache = require('node-cache');
const config = require('./config');
const eventFetcher = require('./services/eventFetcher');

const app = express();
const cache = new NodeCache({ stdTTL: config.cacheDuration });

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Fetch events on startup and refresh periodically
let isInitialFetch = true;

async function refreshEvents() {
  try {
    console.log('Refreshing events...');
    await eventFetcher.fetchAllEvents();
    cache.set('lastUpdate', new Date().toISOString());
    console.log('Events refreshed successfully');
  } catch (error) {
    console.error('Error refreshing events:', error.message);
  }
}

// Initial fetch
refreshEvents().then(() => {
  isInitialFetch = false;
});

// Refresh events periodically (every cache duration)
setInterval(refreshEvents, config.cacheDuration * 1000);

// API Routes

// Get all events with optional filtering
app.get('/api/events', (req, res) => {
  try {
    const filters = {
      category: req.query.category,
      search: req.query.search
    };

    const events = eventFetcher.getEvents(filters);
    const lastUpdate = cache.get('lastUpdate');

    res.json({
      success: true,
      count: events.length,
      lastUpdate,
      events
    });
  } catch (error) {
    console.error('Error getting events:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch events'
    });
  }
});

// Get event categories
app.get('/api/categories', (req, res) => {
  res.json({
    success: true,
    categories: Object.keys(config.categories)
  });
});

// Force refresh events (useful for testing)
app.post('/api/refresh', async (req, res) => {
  try {
    await refreshEvents();
    res.json({
      success: true,
      message: 'Events refreshed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to refresh events'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    config: {
      hasTicketmasterKey: !!config.ticketmasterApiKey,
      hasSeatGeekKey: !!config.seatgeekClientId,
      cacheDuration: config.cacheDuration,
      location: config.location.city
    }
  });
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   Walnut Creek Event Feed                                 ║
║   Server running on http://localhost:${PORT}               ║
║                                                           ║
║   Location: ${config.location.city}, ${config.location.state}                           ║
║   Radius: ${config.location.radius} miles                                  ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);

  if (!config.ticketmasterApiKey && !config.seatgeekClientId) {
    console.warn('\n⚠️  WARNING: No API keys configured!');
    console.warn('   Copy .env.example to .env and add your API keys.');
    console.warn('   The app will have limited functionality without API keys.\n');
  }
});

module.exports = app;
