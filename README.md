# Walnut Creek Event Feed

A web application that scans and aggregates events happening in and around Walnut Creek, CA. Displays concerts, performances, family events, farmer's markets, sports, and more from multiple sources.

## Features

- **Multi-Source Event Aggregation**: Pulls events from Ticketmaster, SeatGeek, and local venues
- **Smart Categorization**: Automatically categorizes events (concerts, performances, family, markets, sports)
- **Real-Time Search**: Filter events by keywords, venue, or description
- **Location-Based**: Focuses on Walnut Creek and surrounding cities (25-mile radius)
- **Responsive Design**: Works great on desktop, tablet, and mobile
- **Auto-Refresh**: Automatically updates event listings every 30 minutes
- **Clean UI**: Modern, user-friendly interface with event cards

## Screenshots

The application displays events in an attractive card-based layout with:
- Event images
- Date and time
- Venue and location
- Category badges
- Price information
- Direct links to ticket purchases

## Getting Started

### Prerequisites

- Node.js 14+ and npm
- API keys from event providers (optional but recommended)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd walnutcreek-eventfeed
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API keys** (optional but recommended)

   Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your API keys:
   ```
   TICKETMASTER_API_KEY=your_key_here
   SEATGEEK_CLIENT_ID=your_key_here
   ```

   **Getting API Keys:**
   - **Ticketmaster**: Sign up at [Ticketmaster Developer Portal](https://developer.ticketmaster.com/)
   - **SeatGeek**: Sign up at [SeatGeek Platform](https://platform.seatgeek.com/)

   Both services offer free API access for personal projects.

4. **Start the server**
   ```bash
   npm start
   ```

5. **Open in browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Web Interface

- **Browse Events**: Scroll through the event cards on the main page
- **Search**: Use the search bar to find specific events, venues, or keywords
- **Filter by Category**: Use the dropdown to show only specific event types
- **Refresh**: Click the refresh button to manually update event listings
- **View Details**: Click "View Details" on any event card to visit the ticket page

### API Endpoints

The application also provides REST API endpoints:

- `GET /api/events` - Get all events
  - Query params: `category`, `search`
  - Example: `/api/events?category=concerts&search=jazz`

- `GET /api/categories` - Get available categories

- `POST /api/refresh` - Force refresh event data

- `GET /api/health` - Health check and configuration status

## Project Structure

```
walnutcreek-eventfeed/
├── server.js                 # Express server
├── config.js                 # Configuration management
├── package.json              # Dependencies
├── .env.example              # Example environment variables
├── services/
│   └── eventFetcher.js       # Event fetching logic
└── public/
    ├── index.html            # Main webpage
    ├── styles.css            # Styling
    └── app.js                # Frontend JavaScript
```

## Configuration

Key configuration options in `config.js`:

- **Location**: Walnut Creek coordinates and search radius (default: 25 miles)
- **Nearby Cities**: List of cities to include in the search
- **Cache Duration**: How long to cache event data (default: 30 minutes)
- **Categories**: Event classification keywords

## Development

### Adding New Event Sources

To add a new event source:

1. Add a new method to `services/eventFetcher.js`
2. Implement the fetching logic
3. Return events in the standard format:
   ```javascript
   {
     id: string,
     title: string,
     date: string,      // YYYY-MM-DD
     time: string,      // HH:MM or 'TBA'
     venue: string,
     city: string,
     category: string,
     description: string,
     url: string,
     image: string,
     price: string,
     source: string
   }
   ```
4. Add the new source to the `fetchAllEvents()` method

### Customizing Location

Edit the `location` object in `config.js` to change the target area:

```javascript
location: {
  city: 'Your City',
  state: 'CA',
  radius: 25,
  lat: your_latitude,
  lon: your_longitude,
  nearbyCities: ['City1', 'City2', ...]
}
```

## Troubleshooting

### No Events Showing

1. Check if API keys are configured correctly in `.env`
2. Check the server logs for API errors
3. Try the `/api/health` endpoint to verify configuration
4. Manually trigger a refresh with the refresh button

### API Rate Limits

If you hit API rate limits:
- Increase the `CACHE_DURATION` in `.env` (default: 1800 seconds)
- Consider implementing a database for persistent caching
- Reduce the search radius in `config.js`

### Server Won't Start

- Ensure port 3000 is available or set a different `PORT` in `.env`
- Check that all dependencies are installed: `npm install`
- Verify Node.js version: `node --version` (should be 14+)

## Future Enhancements

Potential improvements:
- Add more event sources (Eventbrite, local venue APIs)
- Implement persistent database storage
- Add user accounts and favorite events
- Email notifications for new events
- Calendar export (iCal format)
- Social sharing features
- Event recommendations based on user preferences

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

- Event data provided by Ticketmaster and SeatGeek APIs
- Built with Express.js and vanilla JavaScript
- Designed for the Walnut Creek, CA community
