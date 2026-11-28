/**
 * Reusable Dynamic Pricing Simulation Utility
 *
 * Calculates an updated ticket price using simple if/else conditions
 * based on remaining seats, days before departure, and simulated demand.
 * No machine learning or external airline APIs are used.
 */

const DEFAULT_DAYS_BEFORE_DEPARTURE = 14;

/**
 * Converts a YYYY-MM-DD departure date string into whole days from today.
 * Falls back to DEFAULT_DAYS_BEFORE_DEPARTURE if no valid date is provided.
 */
export function getDaysBeforeDeparture(departureDate) {
  if (!departureDate) {
    return DEFAULT_DAYS_BEFORE_DEPARTURE;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const departure = new Date(`${departureDate}T00:00:00`);
  if (Number.isNaN(departure.getTime())) {
    return DEFAULT_DAYS_BEFORE_DEPARTURE;
  }

  const diffMs = departure.getTime() - today.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  return Math.max(0, diffDays);
}

/**
 * Calculates the simulated dynamic ticket price.
 *
 * @param {Object} params
 * @param {number} params.basePrice - Original base ticket price
 * @param {number} params.remainingSeats - Number of seats left on the flight
 * @param {number} params.daysBeforeDeparture - Days remaining until departure
 * @param {'Low' | 'Medium' | 'High'} params.demandLevel - Simulated demand level
 */
export function calculateDynamicPrice({
  basePrice,
  remainingSeats,
  daysBeforeDeparture,
  demandLevel,
}) {
  // 1. Seat scarcity rule: fewer seats left increases the price
  let seatMultiplier = 0;
  if (remainingSeats <= 5) {
    seatMultiplier = 0.25; // +25% when 5 or fewer seats remain
  } else if (remainingSeats <= 15) {
    seatMultiplier = 0.12; // +12% when 6 to 15 seats remain
  }

  // 2. Booking window rule: last-minute bookings cost more; early bookings save money
  let daysMultiplier = 0;
  if (daysBeforeDeparture <= 3) {
    daysMultiplier = 0.30; // +30% for last-minute (0-3 days)
  } else if (daysBeforeDeparture <= 14) {
    daysMultiplier = 0.15; // +15% for booking within 2 weeks
  } else if (daysBeforeDeparture >= 45) {
    daysMultiplier = -0.10; // -10% early-bird discount (45+ days ahead)
  }

  // 3. Simulated demand rule: high demand raises price, low demand lowers it
  let demandMultiplier = 0;
  if (demandLevel === 'High') {
    demandMultiplier = 0.20; // +20% for high demand
  } else if (demandLevel === 'Medium') {
    demandMultiplier = 0.05; // +5% for medium demand
  } else if (demandLevel === 'Low') {
    demandMultiplier = -0.08; // -8% for low demand
  }

  const totalMultiplier = 1 + seatMultiplier + daysMultiplier + demandMultiplier;
  const updatedPrice = Math.max(1, Math.round(basePrice * totalMultiplier));
  const priceDifference = updatedPrice - basePrice;

  return {
    originalPrice: basePrice,
    updatedPrice,
    priceDifference,
    demandLevel,
    remainingSeats,
    daysBeforeDeparture,
  };
}
