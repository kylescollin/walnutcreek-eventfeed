// State management
let allEvents = [];
let filteredEvents = [];
let currentCategory = 'all';
let currentSearch = '';

// DOM elements
const eventsGrid = document.getElementById('eventsGrid');
const loadingSpinner = document.getElementById('loadingSpinner');
const noEventsDiv = document.getElementById('noEvents');
const eventCountDiv = document.getElementById('eventCount');
const lastUpdateDiv = document.getElementById('lastUpdate');
const footerUpdateSpan = document.getElementById('footerUpdate');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const refreshBtn = document.getElementById('refreshBtn');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    fetchEvents();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Search input with debounce
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            currentSearch = e.target.value;
            filterAndDisplayEvents();
        }, 300);
    });

    // Category filter
    categoryFilter.addEventListener('change', (e) => {
        currentCategory = e.target.value;
        filterAndDisplayEvents();
    });

    // Refresh button
    refreshBtn.addEventListener('click', () => {
        refreshEvents();
    });
}

// Fetch events from API
async function fetchEvents() {
    try {
        showLoading(true);
        const response = await fetch('/api/events');
        const data = await response.json();

        if (data.success) {
            allEvents = data.events;
            updateLastUpdate(data.lastUpdate);
            filterAndDisplayEvents();
        } else {
            showError('Failed to load events');
        }
    } catch (error) {
        console.error('Error fetching events:', error);
        showError('Failed to load events. Please try again.');
    } finally {
        showLoading(false);
    }
}

// Refresh events
async function refreshEvents() {
    refreshBtn.classList.add('spinning');
    try {
        await fetch('/api/refresh', { method: 'POST' });
        await fetchEvents();
    } catch (error) {
        console.error('Error refreshing events:', error);
        showError('Failed to refresh events');
    } finally {
        refreshBtn.classList.remove('spinning');
    }
}

// Filter and display events
function filterAndDisplayEvents() {
    // Apply filters
    filteredEvents = allEvents.filter(event => {
        // Category filter
        if (currentCategory !== 'all' && event.category !== currentCategory) {
            return false;
        }

        // Search filter
        if (currentSearch) {
            const searchLower = currentSearch.toLowerCase();
            return (
                event.title.toLowerCase().includes(searchLower) ||
                event.description.toLowerCase().includes(searchLower) ||
                event.venue.toLowerCase().includes(searchLower) ||
                event.city.toLowerCase().includes(searchLower)
            );
        }

        return true;
    });

    // Update count
    updateEventCount();

    // Display events
    displayEvents();
}

// Display events in grid
function displayEvents() {
    eventsGrid.innerHTML = '';

    if (filteredEvents.length === 0) {
        noEventsDiv.style.display = 'block';
        eventsGrid.style.display = 'none';
        return;
    }

    noEventsDiv.style.display = 'none';
    eventsGrid.style.display = 'grid';

    filteredEvents.forEach(event => {
        const eventCard = createEventCard(event);
        eventsGrid.appendChild(eventCard);
    });
}

// Create event card HTML
function createEventCard(event) {
    const card = document.createElement('div');
    card.className = 'event-card';

    const formattedDate = formatDate(event.date);
    const formattedTime = event.time !== 'TBA' ? formatTime(event.time) : 'TBA';

    card.innerHTML = `
        ${event.image ? `<img src="${event.image}" alt="${event.title}" class="event-image" onerror="this.style.display='none'">` : '<div class="event-image"></div>'}
        <div class="event-content">
            <span class="event-category category-${event.category}">${event.category}</span>
            <h3 class="event-title">${escapeHtml(event.title)}</h3>
            <div class="event-details">
                <div class="event-detail">
                    <span>📅</span>
                    <span>${formattedDate}</span>
                </div>
                <div class="event-detail">
                    <span>🕐</span>
                    <span>${formattedTime}</span>
                </div>
                <div class="event-detail">
                    <span>📍</span>
                    <span>${escapeHtml(event.venue)}, ${escapeHtml(event.city)}</span>
                </div>
            </div>
            ${event.description ? `<p class="event-description">${escapeHtml(event.description)}</p>` : ''}
            <div class="event-footer">
                <span class="event-price">${escapeHtml(event.price)}</span>
                <a href="${event.url}" target="_blank" rel="noopener noreferrer" class="event-link">
                    View Details →
                </a>
            </div>
            <div class="event-source">via ${escapeHtml(event.source)}</div>
        </div>
    `;

    return card;
}

// Update event count
function updateEventCount() {
    const total = allEvents.length;
    const filtered = filteredEvents.length;

    if (currentCategory === 'all' && !currentSearch) {
        eventCountDiv.textContent = `${total} events found`;
    } else {
        eventCountDiv.textContent = `${filtered} of ${total} events`;
    }
}

// Update last update time
function updateLastUpdate(timestamp) {
    if (!timestamp) return;

    const date = new Date(timestamp);
    const timeString = date.toLocaleString();

    lastUpdateDiv.textContent = `Last updated: ${timeString}`;
    footerUpdateSpan.textContent = timeString;
}

// Show/hide loading spinner
function showLoading(show) {
    loadingSpinner.style.display = show ? 'block' : 'none';
    eventsGrid.style.display = show ? 'none' : 'grid';
}

// Show error message
function showError(message) {
    eventsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--accent-color);">
            <h3>⚠️ ${message}</h3>
        </div>
    `;
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Reset time for comparison
    today.setHours(0, 0, 0, 0);
    tomorrow.setHours(0, 0, 0, 0);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);

    if (compareDate.getTime() === today.getTime()) {
        return 'Today';
    } else if (compareDate.getTime() === tomorrow.getTime()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
        });
    }
}

function formatTime(timeString) {
    if (timeString === 'TBA') return 'TBA';

    try {
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    } catch (error) {
        return timeString;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Auto-refresh events every 30 minutes
setInterval(() => {
    console.log('Auto-refreshing events...');
    fetchEvents();
}, 30 * 60 * 1000);
