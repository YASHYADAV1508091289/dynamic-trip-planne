import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FLIGHTS, HOTELS } from '../data/mockTravelData';
import { useTrip } from '../context/useTrip';
import { calculateDynamicPrice, getDaysBeforeDeparture } from '../utils/pricing';

const POPULAR_DESTINATIONS = [
  {
    id: 1,
    city: 'Goa',
    country: 'India',
    description: 'Golden beaches, coastal cafes, and laid-back tropical sunsets.',
    tag: 'India',
    accent: '#0b3b5a',
  },
  {
    id: 2,
    city: 'Jaipur',
    country: 'India',
    description: 'Royal forts, vibrant bazaars, and historic pink sandstone architecture.',
    tag: 'India',
    accent: '#7c2d12',
  },
  {
    id: 3,
    city: 'Mumbai',
    country: 'India',
    description: 'Seafront promenades, art deco heritage, and bustling food streets.',
    tag: 'India',
    accent: '#142d54',
  },
  {
    id: 4,
    city: 'Delhi',
    country: 'India',
    description: 'Ancient monuments, leafy boulevards, and rich culinary traditions.',
    tag: 'India',
    accent: '#1d3557',
  },
  {
    id: 5,
    city: 'Paris',
    country: 'France',
    description: 'Iconic boulevards, world-class museums, and riverside cafes.',
    tag: 'Europe',
    accent: '#1e3a8a',
  },
  {
    id: 6,
    city: 'Tokyo',
    country: 'Japan',
    description: 'Historic shrines, vibrant neighborhoods, and renowned cuisine.',
    tag: 'Asia',
    accent: '#0f4c81',
  },
];

const CITY_ALIASES = {
  bangalore: 'bengaluru',
  'new delhi': 'delhi',
  bombay: 'mumbai',
  calcutta: 'kolkata',
  madras: 'chennai',
  cochin: 'kochi',
};

function matchesDestinationQuery(item, rawQuery) {
  if (!rawQuery) return true;
  const query = rawQuery.trim().toLowerCase();
  const normalizedQuery = CITY_ALIASES[query] || query;

  const city = item.destination.toLowerCase();
  const country = (item.country || '').toLowerCase();

  return (
    city.includes(query) ||
    city.includes(normalizedQuery) ||
    country.includes(query)
  );
}

const AIRLINES = ['All', ...new Set(FLIGHTS.map((flight) => flight.airline))];

const RATING_OPTIONS = [
  { label: 'All Ratings', value: 0 },
  { label: '4.0+ Stars', value: 4.0 },
  { label: '4.5+ Stars', value: 4.5 },
  { label: '4.8+ Stars', value: 4.8 },
];

function formatPriceDiff(diff) {
  if (diff > 0) return `+$${diff}`;
  if (diff < 0) return `-$${Math.abs(diff)}`;
  return '$0';
}

function HomePage() {
  const {
    tripDetails,
    selectedFlight,
    selectedHotel,
    updateTripDetails,
    toggleFlight,
    toggleHotel,
    clearTrip,
  } = useTrip();

  const [searchForm, setSearchForm] = useState(tripDetails);

  const [activeDestination, setActiveDestination] = useState(
    tripDetails.destination || ''
  );
  const [selectedAirline, setSelectedAirline] = useState('All');
  const [flightSort, setFlightSort] = useState('default');
  const [simulatedDemand, setSimulatedDemand] = useState('Auto');

  const [minRating, setMinRating] = useState(0);
  const [hotelSort, setHotelSort] = useState('default');

  const daysBeforeDeparture = getDaysBeforeDeparture(searchForm.departureDate);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSearchForm((prev) => ({ ...prev, [name]: value }));
    updateTripDetails({ [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedDest = searchForm.destination.trim();
    setActiveDestination(trimmedDest);
    updateTripDetails({ ...searchForm, destination: trimmedDest });
    const resultsEl = document.getElementById('search-results');
    if (resultsEl) {
      resultsEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleResetFilters = () => {
    const empty = {
      fromCity: '',
      destination: '',
      departureDate: '',
      returnDate: '',
      travelers: '1',
    };
    setSearchForm(empty);
    updateTripDetails(empty);
    setActiveDestination('');
    setSelectedAirline('All');
    setFlightSort('default');
    setSimulatedDemand('Auto');
    setMinRating(0);
    setHotelSort('default');
  };

  const handleSelectDestination = (city) => {
    setSearchForm((prev) => ({ ...prev, destination: city }));
    updateTripDetails({ destination: city });
    setActiveDestination(city);
    const resultsEl = document.getElementById('search-results');
    if (resultsEl) {
      resultsEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const flightsWithPricing = useMemo(() => {
    return FLIGHTS.map((flight) => {
      const demandLevel =
        simulatedDemand === 'Auto' ? flight.demandLevel : simulatedDemand;
      const pricing = calculateDynamicPrice({
        basePrice: flight.price,
        remainingSeats: flight.remainingSeats,
        daysBeforeDeparture,
        demandLevel,
      });

      return { ...flight, pricing };
    });
  }, [daysBeforeDeparture, simulatedDemand]);

  const filteredFlights = useMemo(() => {
    const list = flightsWithPricing.filter((flight) => {
      const matchesDestination = matchesDestinationQuery(flight, activeDestination);
      const matchesAirline =
        selectedAirline === 'All' || flight.airline === selectedAirline;
      return matchesDestination && matchesAirline;
    });

    if (flightSort === 'price-asc') {
      return [...list].sort(
        (a, b) => a.pricing.updatedPrice - b.pricing.updatedPrice
      );
    }
    if (flightSort === 'price-desc') {
      return [...list].sort(
        (a, b) => b.pricing.updatedPrice - a.pricing.updatedPrice
      );
    }
    return list;
  }, [flightsWithPricing, activeDestination, selectedAirline, flightSort]);

  const filteredHotels = useMemo(() => {
    const list = HOTELS.filter((hotel) => {
      const matchesDestination = matchesDestinationQuery(hotel, activeDestination);
      const matchesRating = hotel.rating >= minRating;
      return matchesDestination && matchesRating;
    });

    if (hotelSort === 'price-asc') {
      return [...list].sort((a, b) => a.pricePerNight - b.pricePerNight);
    }
    if (hotelSort === 'price-desc') {
      return [...list].sort((a, b) => b.pricePerNight - a.pricePerNight);
    }
    return list;
  }, [activeDestination, minRating, hotelSort]);

  const activeSelectedFlight = useMemo(() => {
    if (!selectedFlight) return null;
    return (
      flightsWithPricing.find((f) => f.id === selectedFlight.id) || selectedFlight
    );
  }, [flightsWithPricing, selectedFlight]);

  const travelersCount = Math.max(1, Number(searchForm.travelers) || 1);
  const totalFlightCost = activeSelectedFlight
    ? activeSelectedFlight.pricing.updatedPrice * travelersCount
    : 0;
  const totalHotelCost = selectedHotel ? selectedHotel.pricePerNight : 0;
  const estimatedTotal = totalFlightCost + totalHotelCost;

  return (
    <main className="home" id="top">
      {/* Travel Search Section */}
      <section className="search-section" id="travel-search">
        <div className="container">
          <div className="search-header">
            <h1 className="search-header__title">Plan Your Next Trip</h1>
            <p className="search-header__subtitle">
              Search flights and hotels by destination, compare simulated dynamic
              prices, and select your itinerary.
            </p>
          </div>

          <form className="search-card" onSubmit={handleSubmit}>
            <div className="search-grid">
              <div className="form-field">
                <label className="form-field__label" htmlFor="fromCity">
                  From city
                </label>
                <input
                  id="fromCity"
                  name="fromCity"
                  type="text"
                  className="form-field__input"
                  placeholder="e.g. London"
                  value={searchForm.fromCity}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="destination">
                  Destination
                </label>
                <input
                  id="destination"
                  name="destination"
                  type="text"
                  className="form-field__input"
                  placeholder="e.g. Paris, Tokyo"
                  value={searchForm.destination}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="departureDate">
                  Departure date
                </label>
                <input
                  id="departureDate"
                  name="departureDate"
                  type="date"
                  className="form-field__input"
                  value={searchForm.departureDate}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="returnDate">
                  Return date
                </label>
                <input
                  id="returnDate"
                  name="returnDate"
                  type="date"
                  className="form-field__input"
                  value={searchForm.returnDate}
                  min={searchForm.departureDate || undefined}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="travelers">
                  Travelers
                </label>
                <input
                  id="travelers"
                  name="travelers"
                  type="number"
                  min="1"
                  max="20"
                  className="form-field__input"
                  value={searchForm.travelers}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field form-field--action">
                <button type="submit" className="btn-primary search-btn">
                  Search
                </button>
              </div>
            </div>
          </form>

          {activeDestination && (
            <div className="search-summary" role="status">
              <span>
                Showing results for <strong>{activeDestination}</strong> ({travelersCount}{' '}
                {travelersCount === 1 ? 'traveler' : 'travelers'})
              </span>
              <button
                type="button"
                className="btn-outline btn-sm"
                onClick={handleResetFilters}
              >
                Show All
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Selected Trip Bar */}
      {(activeSelectedFlight || selectedHotel) && (
        <section className="selection-bar" aria-label="Selected trip summary">
          <div className="container selection-bar__inner">
            <div className="selection-bar__details">
              <h2 className="selection-bar__title">Your Selected Trip</h2>
              <div className="selection-bar__items">
                <span>
                  <strong>Flight:</strong>{' '}
                  {activeSelectedFlight
                    ? `${activeSelectedFlight.airline} (${activeSelectedFlight.flightNumber}) · ${activeSelectedFlight.fromCity} → ${activeSelectedFlight.destination} · $${activeSelectedFlight.pricing.updatedPrice} × ${travelersCount} (Simulated)`
                    : 'None selected'}
                </span>
                <span>
                  <strong>Hotel:</strong>{' '}
                  {selectedHotel
                    ? `${selectedHotel.name} (${selectedHotel.destination}) · $${selectedHotel.pricePerNight}/night`
                    : 'None selected'}
                </span>
              </div>
            </div>

            <div className="selection-bar__actions">
              <div className="selection-bar__total">
                Est. Total: <strong>${estimatedTotal}</strong>
              </div>
              <Link to="/my-trip" className="btn-primary btn-sm">
                View My Trip
              </Link>
              <button
                type="button"
                className="btn-outline btn-sm"
                onClick={clearTrip}
              >
                Clear
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Flight & Hotel Search Results */}
      <section className="results-section" id="search-results">
        <div className="container">
          {/* Flights Block */}
          <div className="results-block">
            <div className="sim-notice" role="note">
              <span className="sim-notice__badge">Simulated Pricing</span>
              <span>
                Ticket prices below use a local dynamic pricing simulation based on
                remaining seats, <strong>{daysBeforeDeparture}</strong> days before
                departure, and demand level (no real airline APIs).
              </span>
            </div>

            <div className="results-header">
              <div>
                <h2 className="section-header__title">
                  Available Flights ({filteredFlights.length})
                </h2>
                <p className="section-header__subtitle">
                  Filter by airline, adjust simulated demand, or sort by updated price.
                </p>
              </div>

              <div className="controls-group">
                <div className="filter-pills" role="group" aria-label="Filter by airline">
                  {AIRLINES.map((airline) => (
                    <button
                      key={airline}
                      type="button"
                      className={`filter-pill ${
                        selectedAirline === airline ? 'filter-pill--active' : ''
                      }`}
                      onClick={() => setSelectedAirline(airline)}
                    >
                      {airline}
                    </button>
                  ))}
                </div>

                <label className="sort-control">
                  <span className="sort-control__label">Demand:</span>
                  <select
                    className="sort-control__select"
                    value={simulatedDemand}
                    onChange={(e) => setSimulatedDemand(e.target.value)}
                  >
                    <option value="Auto">Auto (Per Flight)</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </label>

                <label className="sort-control">
                  <span className="sort-control__label">Sort:</span>
                  <select
                    className="sort-control__select"
                    value={flightSort}
                    onChange={(e) => setFlightSort(e.target.value)}
                  >
                    <option value="default">Recommended</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </label>
              </div>
            </div>

            {filteredFlights.length === 0 ? (
              <div className="empty-state">
                <p>No flights match your current filters.</p>
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={handleResetFilters}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="results-grid">
                {filteredFlights.map((flight) => {
                  const isSelected = activeSelectedFlight?.id === flight.id;
                  const {
                    originalPrice,
                    updatedPrice,
                    priceDifference,
                    demandLevel,
                    remainingSeats,
                  } = flight.pricing;

                  const diffClass =
                    priceDifference > 0
                      ? 'diff-up'
                      : priceDifference < 0
                        ? 'diff-down'
                        : 'diff-neutral';

                  const demandClass = `demand-badge demand-badge--${demandLevel.toLowerCase()}`;

                  return (
                    <article
                      key={flight.id}
                      className={`result-card ${
                        isSelected ? 'result-card--selected' : ''
                      }`}
                    >
                      <div className="result-card__top">
                        <div>
                          <div className="result-card__badges">
                            <span className="result-card__badge">{flight.airline}</span>
                            <span className={demandClass}>
                              {demandLevel} Demand
                            </span>
                          </div>
                          <h3 className="result-card__title">
                            {flight.fromCity} → {flight.destination}
                          </h3>
                          <p className="result-card__meta">
                            Flight {flight.flightNumber} · {flight.stops}
                          </p>
                        </div>
                        <div className="result-card__price">
                          <span className="price-sim-label">Simulated Price</span>
                          <span className="price-amount">${updatedPrice}</span>
                          <span className="price-unit">per traveler</span>
                        </div>
                      </div>

                      <div className="flight-times">
                        <div>
                          <span className="flight-times__label">Departure</span>
                          <strong>{flight.departureTime}</strong>
                        </div>
                        <div className="flight-times__duration">{flight.duration}</div>
                        <div>
                          <span className="flight-times__label">Arrival</span>
                          <strong>{flight.arrivalTime}</strong>
                        </div>
                      </div>

                      <div className="pricing-details">
                        <div className="pricing-details__item">
                          <span className="pricing-details__label">Original</span>
                          <strong>${originalPrice}</strong>
                        </div>
                        <div className="pricing-details__item">
                          <span className="pricing-details__label">Difference</span>
                          <strong className={diffClass}>
                            {formatPriceDiff(priceDifference)}
                          </strong>
                        </div>
                        <div className="pricing-details__item">
                          <span className="pricing-details__label">Seats Left</span>
                          <strong
                            className={remainingSeats <= 5 ? 'seats-low' : ''}
                          >
                            {remainingSeats}
                          </strong>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`btn-primary result-card__btn ${
                          isSelected ? 'btn-selected' : ''
                        }`}
                        onClick={() => toggleFlight(flight)}
                      >
                        {isSelected ? 'Selected ✓' : 'Select Flight'}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Hotels Block */}
          <div className="results-block">
            <div className="results-header">
              <div>
                <h2 className="section-header__title">
                  Available Hotels ({filteredHotels.length})
                </h2>
                <p className="section-header__subtitle">
                  Filter by guest rating or sort by nightly rate.
                </p>
              </div>

              <div className="controls-group">
                <div className="filter-pills" role="group" aria-label="Filter by hotel rating">
                  {RATING_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`filter-pill ${
                        minRating === option.value ? 'filter-pill--active' : ''
                      }`}
                      onClick={() => setMinRating(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

                <label className="sort-control">
                  <span className="sort-control__label">Sort:</span>
                  <select
                    className="sort-control__select"
                    value={hotelSort}
                    onChange={(e) => setHotelSort(e.target.value)}
                  >
                    <option value="default">Recommended</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </label>
              </div>
            </div>

            {filteredHotels.length === 0 ? (
              <div className="empty-state">
                <p>No hotels match your current filters.</p>
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={handleResetFilters}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="results-grid">
                {filteredHotels.map((hotel) => {
                  const isSelected = selectedHotel?.id === hotel.id;
                  return (
                    <article
                      key={hotel.id}
                      className={`result-card ${
                        isSelected ? 'result-card--selected' : ''
                      }`}
                    >
                      <div className="result-card__top">
                        <div>
                          <span className="result-card__badge">
                            ★ {hotel.rating.toFixed(1)}
                          </span>
                          <h3 className="result-card__title">{hotel.name}</h3>
                          <p className="result-card__meta">
                            {hotel.destination}, {hotel.country}
                          </p>
                        </div>
                        <div className="result-card__price">
                          <span className="price-amount">${hotel.pricePerNight}</span>
                          <span className="price-unit">per night</span>
                        </div>
                      </div>

                      <div className="amenity-list">
                        {hotel.amenities.map((amenity) => (
                          <span key={amenity} className="amenity-tag">
                            {amenity}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        className={`btn-primary result-card__btn ${
                          isSelected ? 'btn-selected' : ''
                        }`}
                        onClick={() => toggleHotel(hotel)}
                      >
                        {isSelected ? 'Selected ✓' : 'Select Hotel'}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Popular Destinations Section */}
      <section className="destinations-section" id="destinations">
        <div className="container">
          <div className="section-header">
            <h2 className="section-header__title">Popular Destinations</h2>
            <p className="section-header__subtitle">
              Click any destination to filter matching flights and hotels.
            </p>
          </div>

          <div className="destinations-grid">
            {POPULAR_DESTINATIONS.map((item) => (
              <article key={item.id} className="dest-card">
                <div
                  className="dest-card__header"
                  style={{ backgroundColor: item.accent }}
                >
                  <span className="dest-card__tag">{item.tag}</span>
                  <h3 className="dest-card__city">{item.city}</h3>
                  <p className="dest-card__country">{item.country}</p>
                </div>
                <div className="dest-card__body">
                  <p className="dest-card__desc">{item.description}</p>
                  <button
                    type="button"
                    className="btn-primary dest-card__btn"
                    onClick={() => handleSelectDestination(item.city)}
                  >
                    Select Destination
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
