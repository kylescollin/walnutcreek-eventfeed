require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // API Keys
  ticketmasterApiKey: process.env.TICKETMASTER_API_KEY,
  seatgeekClientId: process.env.SEATGEEK_CLIENT_ID,

  // Cache settings
  cacheDuration: parseInt(process.env.CACHE_DURATION) || 1800, // 30 minutes default

  // Location settings for Walnut Creek area
  location: {
    city: 'Walnut Creek',
    state: 'CA',
    radius: 25, // miles
    lat: 37.9101,
    lon: -122.0652,
    nearbyCities: [
      'Walnut Creek',
      'Concord',
      'Pleasant Hill',
      'Lafayette',
      'Danville',
      'San Ramon',
      'Alamo',
      'Orinda',
      'Martinez',
      'Clayton'
    ]
  },

  // Event categories
  categories: {
    concerts: ['Music', 'Concert', 'Rock', 'Pop', 'Jazz', 'Classical'],
    performances: ['Theater', 'Theatre', 'Performance', 'Dance', 'Comedy', 'Show'],
    family: ['Family', 'Kids', 'Children'],
    markets: ['Market', 'Farmers Market', 'Fair', 'Festival'],
    sports: ['Sports', 'Game'],
    other: ['Community', 'Arts', 'Food', 'Wine']
  }
};
