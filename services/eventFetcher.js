const axios = require('axios');
const cheerio = require('cheerio');
const config = require('../config');

class EventFetcher {
  constructor() {
    this.events = [];
  }

  // Fetch events from Ticketmaster API
  async fetchTicketmasterEvents() {
    if (!config.ticketmasterApiKey) {
      console.log('Ticketmaster API key not configured, skipping...');
      return [];
    }

    try {
      const response = await axios.get('https://app.ticketmaster.com/discovery/v2/events.json', {
        params: {
          apikey: config.ticketmasterApiKey,
          latlong: `${config.location.lat},${config.location.lon}`,
          radius: config.location.radius,
          unit: 'miles',
          size: 100,
          sort: 'date,asc'
        },
        timeout: 10000
      });

      if (response.data._embedded && response.data._embedded.events) {
        return response.data._embedded.events.map(event => ({
          id: `tm-${event.id}`,
          title: event.name,
          date: event.dates.start.localDate,
          time: event.dates.start.localTime || 'TBA',
          venue: event._embedded?.venues?.[0]?.name || 'TBA',
          city: event._embedded?.venues?.[0]?.city?.name || config.location.city,
          category: this.categorizeEvent(event.classifications?.[0]?.segment?.name || 'Other'),
          description: event.info || event.pleaseNote || '',
          url: event.url,
          image: event.images?.[0]?.url || '',
          price: event.priceRanges?.[0] ? `$${event.priceRanges[0].min} - $${event.priceRanges[0].max}` : 'See website',
          source: 'Ticketmaster'
        }));
      }
      return [];
    } catch (error) {
      console.error('Error fetching Ticketmaster events:', error.message);
      return [];
    }
  }

  // Fetch events from SeatGeek API
  async fetchSeatGeekEvents() {
    if (!config.seatgeekClientId) {
      console.log('SeatGeek API key not configured, skipping...');
      return [];
    }

    try {
      const response = await axios.get('https://api.seatgeek.com/2/events', {
        params: {
          client_id: config.seatgeekClientId,
          lat: config.location.lat,
          lon: config.location.lon,
          range: `${config.location.radius}mi`,
          per_page: 100,
          sort: 'datetime_local.asc'
        },
        timeout: 10000
      });

      if (response.data.events) {
        return response.data.events.map(event => ({
          id: `sg-${event.id}`,
          title: event.title,
          date: event.datetime_local.split('T')[0],
          time: event.datetime_local.split('T')[1].substring(0, 5),
          venue: event.venue.name,
          city: event.venue.city || config.location.city,
          category: this.categorizeEvent(event.type),
          description: event.description || '',
          url: event.url,
          image: event.performers?.[0]?.image || '',
          price: event.stats?.lowest_price ? `From $${event.stats.lowest_price}` : 'See website',
          source: 'SeatGeek'
        }));
      }
      return [];
    } catch (error) {
      console.error('Error fetching SeatGeek events:', error.message);
      return [];
    }
  }

  // Fetch events from local venues (example: Lesher Center)
  async fetchLocalVenueEvents() {
    const localEvents = [];

    // This is a placeholder for scraping local venues
    // You could add specific scrapers for venues like:
    // - Lesher Center for the Arts
    // - Walnut Creek Civic Park
    // - Local theaters and performance spaces

    try {
      // Example: Could scrape or use RSS feeds from local venues
      // For now, returning empty array
      console.log('Local venue scraping not yet implemented');
    } catch (error) {
      console.error('Error fetching local venue events:', error.message);
    }

    return localEvents;
  }

  // Categorize events based on keywords
  categorizeEvent(eventType) {
    eventType = eventType || '';
    const typeUpper = eventType.toUpperCase();

    for (const [category, keywords] of Object.entries(config.categories)) {
      if (keywords.some(keyword => typeUpper.includes(keyword.toUpperCase()))) {
        return category;
      }
    }

    return 'other';
  }

  // Fetch all events from all sources
  async fetchAllEvents() {
    console.log('Fetching events from all sources...');

    const [ticketmasterEvents, seatgeekEvents, localEvents] = await Promise.all([
      this.fetchTicketmasterEvents(),
      this.fetchSeatGeekEvents(),
      this.fetchLocalVenueEvents()
    ]);

    // Combine and deduplicate events
    const allEvents = [...ticketmasterEvents, ...seatgeekEvents, ...localEvents];

    // Sort by date
    allEvents.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA - dateB;
    });

    // Filter to only include future events
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    this.events = allEvents.filter(event => new Date(event.date) >= today);

    console.log(`Fetched ${this.events.length} events`);
    return this.events;
  }

  // Get events with optional filtering
  getEvents(filters = {}) {
    let filtered = [...this.events];

    if (filters.category && filters.category !== 'all') {
      filtered = filtered.filter(event => event.category === filters.category);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchLower) ||
        event.description.toLowerCase().includes(searchLower) ||
        event.venue.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }
}

module.exports = new EventFetcher();
