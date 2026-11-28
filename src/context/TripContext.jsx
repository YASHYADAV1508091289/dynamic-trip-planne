import { useEffect, useState } from 'react';
import { TripContext } from './useTrip';

const STORAGE_KEY = 'travel_planner_state_v1';

const INITIAL_TRIP_DETAILS = {
  fromCity: '',
  destination: '',
  departureDate: '',
  returnDate: '',
  travelers: '1',
};

const INITIAL_ITINERARY = [
  {
    id: 'day-1',
    title: 'Day 1',
    subtitle: 'Arrival & Orientation',
    activities: [
      { id: 'act-1', title: 'Airport arrival & hotel check-in', time: '10:00 AM' },
      { id: 'act-2', title: 'Historic city center walking tour', time: '02:00 PM' },
      { id: 'act-3', title: 'Welcome dinner at local bistro', time: '07:30 PM' },
    ],
  },
  {
    id: 'day-2',
    title: 'Day 2',
    subtitle: 'Culture & Sightseeing',
    activities: [
      { id: 'act-4', title: 'Morning museum & landmark visit', time: '09:30 AM' },
      { id: 'act-5', title: 'Riverside cafe & market stroll', time: '01:30 PM' },
    ],
  },
  {
    id: 'day-3',
    title: 'Day 3',
    subtitle: 'Highlights & Departure',
    activities: [
      { id: 'act-6', title: 'Scenic viewpoint & souvenir shopping', time: '10:30 AM' },
      { id: 'act-7', title: 'Pack bags & evening departure', time: '05:00 PM' },
    ],
  },
];

function loadSavedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function TripProvider({ children }) {
  const [saved] = useState(() => loadSavedState());

  const [tripDetails, setTripDetails] = useState(
    () => saved?.tripDetails || INITIAL_TRIP_DETAILS
  );
  const [selectedFlight, setSelectedFlight] = useState(
    () => saved?.selectedFlight || null
  );
  const [selectedHotel, setSelectedHotel] = useState(
    () => saved?.selectedHotel || null
  );
  const [itinerary, setItinerary] = useState(
    () => (Array.isArray(saved?.itinerary) ? saved.itinerary : INITIAL_ITINERARY)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          tripDetails,
          selectedFlight,
          selectedHotel,
          itinerary,
        })
      );
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [tripDetails, selectedFlight, selectedHotel, itinerary]);

  const updateTripDetails = (updates) => {
    setTripDetails((prev) => ({ ...prev, ...updates }));
  };

  const toggleFlight = (flight) => {
    setSelectedFlight((prev) => (prev?.id === flight.id ? null : flight));
  };

  const toggleHotel = (hotel) => {
    setSelectedHotel((prev) => (prev?.id === hotel.id ? null : hotel));
  };

  const removeFlight = () => {
    setSelectedFlight(null);
  };

  const removeHotel = () => {
    setSelectedHotel(null);
  };

  const clearTrip = () => {
    setSelectedFlight(null);
    setSelectedHotel(null);
  };

  const addActivity = (dayId, title, time) => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const newActivity = {
      id: `act-${Date.now()}`,
      title: trimmedTitle,
      time: time.trim() || 'Flexible',
    };

    setItinerary((prev) =>
      prev.map((day) =>
        day.id === dayId
          ? { ...day, activities: [...day.activities, newActivity] }
          : day
      )
    );
  };

  const removeActivity = (dayId, activityId) => {
    setItinerary((prev) =>
      prev.map((day) =>
        day.id === dayId
          ? {
              ...day,
              activities: day.activities.filter((act) => act.id !== activityId),
            }
          : day
      )
    );
  };

  const moveActivity = (sourceDayId, activityId, targetDayId, targetIndex = null) => {
    if (sourceDayId === targetDayId && targetIndex === null) return;

    setItinerary((prev) => {
      const sourceDay = prev.find((d) => d.id === sourceDayId);
      if (!sourceDay) return prev;

      const activityIndex = sourceDay.activities.findIndex(
        (act) => act.id === activityId
      );
      if (activityIndex === -1) return prev;

      const movingActivity = sourceDay.activities[activityIndex];

      const withoutSource = prev.map((day) =>
        day.id === sourceDayId
          ? {
              ...day,
              activities: day.activities.filter((act) => act.id !== activityId),
            }
          : day
      );

      return withoutSource.map((day) => {
        if (day.id !== targetDayId) return day;

        const nextActivities = [...day.activities];
        if (
          targetIndex === null ||
          targetIndex < 0 ||
          targetIndex > nextActivities.length
        ) {
          nextActivities.push(movingActivity);
        } else {
          nextActivities.splice(targetIndex, 0, movingActivity);
        }
        return { ...day, activities: nextActivities };
      });
    });
  };

  const value = {
    tripDetails,
    selectedFlight,
    selectedHotel,
    itinerary,
    updateTripDetails,
    toggleFlight,
    toggleHotel,
    removeFlight,
    removeHotel,
    clearTrip,
    addActivity,
    removeActivity,
    moveActivity,
  };

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}
