import { Link } from 'react-router-dom';
import { useTrip } from '../context/useTrip';

function calculateNights(departureDate, returnDate) {
  if (!departureDate || !returnDate) {
    return 1;
  }
  const start = new Date(`${departureDate}T00:00:00`);
  const end = new Date(`${returnDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 1;
  }
  const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
}

function MyTripPage() {
  const {
    tripDetails,
    selectedFlight,
    selectedHotel,
    removeFlight,
    removeHotel,
    clearTrip,
  } = useTrip();

  const travelersCount = Math.max(1, Number(tripDetails.travelers) || 1);
  const nightsCount = calculateNights(
    tripDetails.departureDate,
    tripDetails.returnDate
  );

  const flightPrice = selectedFlight
    ? selectedFlight.pricing?.updatedPrice ?? selectedFlight.price
    : 0;
  const flightSubtotal = selectedFlight ? flightPrice * travelersCount : 0;
  const hotelSubtotal = selectedHotel ? selectedHotel.pricePerNight * nightsCount : 0;
  const estimatedTotal = flightSubtotal + hotelSubtotal;

  const displayDestination =
    tripDetails.destination ||
    selectedFlight?.destination ||
    selectedHotel?.destination ||
    'Not specified';

  return (
    <main className="home">
      <section className="mytrip-section">
        <div className="container">
          <div className="mytrip-header">
            <div>
              <h1 className="search-header__title">My Trip</h1>
              <p className="search-header__subtitle">
                Review your selected flight, hotel, travel dates, and estimated cost.
              </p>
            </div>
            {(selectedFlight || selectedHotel) && (
              <button
                type="button"
                className="btn-outline"
                onClick={clearTrip}
              >
                Clear All Selections
              </button>
            )}
          </div>

          {/* Destination & Dates Card */}
          <div className="mytrip-summary-card">
            <h2 className="mytrip-card__heading">Destination &amp; Dates</h2>
            <div className="mytrip-details-grid">
              <div className="mytrip-detail">
                <span className="mytrip-detail__label">From</span>
                <strong>{tripDetails.fromCity || 'Not specified'}</strong>
              </div>
              <div className="mytrip-detail">
                <span className="mytrip-detail__label">Destination</span>
                <strong>{displayDestination}</strong>
              </div>
              <div className="mytrip-detail">
                <span className="mytrip-detail__label">Departure Date</span>
                <strong>{tripDetails.departureDate || 'Flexible'}</strong>
              </div>
              <div className="mytrip-detail">
                <span className="mytrip-detail__label">Return Date</span>
                <strong>{tripDetails.returnDate || 'Flexible'}</strong>
              </div>
              <div className="mytrip-detail">
                <span className="mytrip-detail__label">Travelers</span>
                <strong>
                  {travelersCount} {travelersCount === 1 ? 'traveler' : 'travelers'}
                </strong>
              </div>
            </div>
          </div>

          {/* Selected Flight & Hotel Grid */}
          <div className="mytrip-grid">
            {/* Selected Flight */}
            <article className="mytrip-card">
              <div className="mytrip-card__top">
                <h2 className="mytrip-card__heading">Selected Flight</h2>
                {selectedFlight && (
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={removeFlight}
                  >
                    Remove Flight
                  </button>
                )}
              </div>

              {selectedFlight ? (
                <div className="mytrip-card__content">
                  <div className="result-card__badges">
                    <span className="result-card__badge">{selectedFlight.airline}</span>
                    <span className="result-card__badge">
                      Flight {selectedFlight.flightNumber}
                    </span>
                  </div>
                  <h3 className="result-card__title">
                    {selectedFlight.fromCity} → {selectedFlight.destination}
                  </h3>
                  <p className="result-card__meta">
                    {selectedFlight.departureTime} – {selectedFlight.arrivalTime} ·{' '}
                    {selectedFlight.duration} · {selectedFlight.stops}
                  </p>
                  <div className="mytrip-cost-line">
                    <span>
                      ${flightPrice} × {travelersCount}{' '}
                      {travelersCount === 1 ? 'traveler' : 'travelers'}
                    </span>
                    <strong>${flightSubtotal}</strong>
                  </div>
                </div>
              ) : (
                <div className="mytrip-empty">
                  <p>No flight selected yet.</p>
                  <Link to="/" className="btn-primary btn-sm">
                    Browse Flights
                  </Link>
                </div>
              )}
            </article>

            {/* Selected Hotel */}
            <article className="mytrip-card">
              <div className="mytrip-card__top">
                <h2 className="mytrip-card__heading">Selected Hotel</h2>
                {selectedHotel && (
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={removeHotel}
                  >
                    Remove Hotel
                  </button>
                )}
              </div>

              {selectedHotel ? (
                <div className="mytrip-card__content">
                  <div className="result-card__badges">
                    <span className="result-card__badge">
                      ★ {selectedHotel.rating.toFixed(1)}
                    </span>
                  </div>
                  <h3 className="result-card__title">{selectedHotel.name}</h3>
                  <p className="result-card__meta">
                    {selectedHotel.destination}, {selectedHotel.country}
                  </p>
                  <div className="amenity-list">
                    {selectedHotel.amenities.map((amenity) => (
                      <span key={amenity} className="amenity-tag">
                        {amenity}
                      </span>
                    ))}
                  </div>
                  <div className="mytrip-cost-line">
                    <span>
                      ${selectedHotel.pricePerNight}/night × {nightsCount}{' '}
                      {nightsCount === 1 ? 'night' : 'nights'}
                    </span>
                    <strong>${hotelSubtotal}</strong>
                  </div>
                </div>
              ) : (
                <div className="mytrip-empty">
                  <p>No hotel selected yet.</p>
                  <Link to="/" className="btn-primary btn-sm">
                    Browse Hotels
                  </Link>
                </div>
              )}
            </article>
          </div>

          {/* Estimated Total Card */}
          <div className="mytrip-total-card">
            <div className="mytrip-total-card__breakdown">
              <div>
                <span>Flight Subtotal:</span> <strong>${flightSubtotal}</strong>
              </div>
              <div>
                <span>Hotel Subtotal:</span> <strong>${hotelSubtotal}</strong>
              </div>
            </div>
            <div className="mytrip-total-card__final">
              <span>Estimated Total Cost</span>
              <strong>${estimatedTotal}</strong>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default MyTripPage;
