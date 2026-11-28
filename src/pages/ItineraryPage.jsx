import { useState } from 'react';
import { useTrip } from '../context/useTrip';

function ItineraryPage() {
  const { itinerary, addActivity, removeActivity, moveActivity } = useTrip();

  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('');
  const [targetDayId, setTargetDayId] = useState('day-1');

  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOverDayId, setDragOverDayId] = useState(null);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addActivity(targetDayId, newTitle, newTime);
    setNewTitle('');
    setNewTime('');
  };

  const handleDragStart = (e, dayId, activityId) => {
    setDraggedItem({ dayId, activityId });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', activityId);
  };

  const handleDragOverDay = (e, dayId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverDayId !== dayId) {
      setDragOverDayId(dayId);
    }
  };

  const handleDropOnActivity = (e, targetDay, targetIndex) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedItem) return;

    moveActivity(draggedItem.dayId, draggedItem.activityId, targetDay, targetIndex);
    setDraggedItem(null);
    setDragOverDayId(null);
  };

  const handleDropOnDay = (e, targetDay) => {
    e.preventDefault();
    if (!draggedItem) return;

    moveActivity(draggedItem.dayId, draggedItem.activityId, targetDay, null);
    setDraggedItem(null);
    setDragOverDayId(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverDayId(null);
  };

  return (
    <main className="home">
      <section className="itinerary-section">
        <div className="container">
          <div className="search-header">
            <h1 className="search-header__title">Day-Wise Travel Itinerary</h1>
            <p className="search-header__subtitle">
              Add activities, move them between days, or drag and drop to reorder
              your schedule.
            </p>
          </div>

          {/* Add Activity Form */}
          <form className="itinerary-form" onSubmit={handleAddSubmit}>
            <div className="itinerary-form__grid">
              <div className="form-field">
                <label className="form-field__label" htmlFor="activityTitle">
                  Activity
                </label>
                <input
                  id="activityTitle"
                  type="text"
                  className="form-field__input"
                  placeholder="e.g. Visit Eiffel Tower"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="activityTime">
                  Time (optional)
                </label>
                <input
                  id="activityTime"
                  type="text"
                  className="form-field__input"
                  placeholder="e.g. 03:00 PM"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-field__label" htmlFor="activityDay">
                  Day
                </label>
                <select
                  id="activityDay"
                  className="form-field__input"
                  value={targetDayId}
                  onChange={(e) => setTargetDayId(e.target.value)}
                >
                  {itinerary.map((day) => (
                    <option key={day.id} value={day.id}>
                      {day.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <button type="submit" className="btn-primary search-btn">
                  Add Activity
                </button>
              </div>
            </div>
          </form>

          {/* 3-Day Columns */}
          <div className="itinerary-grid">
            {itinerary.map((day) => (
              <div
                key={day.id}
                className={`day-column ${
                  dragOverDayId === day.id ? 'day-column--drag-over' : ''
                }`}
                onDragOver={(e) => handleDragOverDay(e, day.id)}
                onDrop={(e) => handleDropOnDay(e, day.id)}
              >
                <div className="day-column__header">
                  <div>
                    <h2 className="day-column__title">{day.title}</h2>
                    <p className="day-column__subtitle">{day.subtitle}</p>
                  </div>
                  <span className="result-card__badge">
                    {day.activities.length}{' '}
                    {day.activities.length === 1 ? 'activity' : 'activities'}
                  </span>
                </div>

                {day.activities.length === 0 ? (
                  <div className="day-column__empty">
                    Drop an activity here or add one above.
                  </div>
                ) : (
                  <ul className="activity-list">
                    {day.activities.map((activity, index) => {
                      const isDragging = draggedItem?.activityId === activity.id;
                      return (
                        <li
                          key={activity.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, day.id, activity.id)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => handleDropOnActivity(e, day.id, index)}
                          onDragEnd={handleDragEnd}
                          className={`activity-card ${
                            isDragging ? 'activity-card--dragging' : ''
                          }`}
                        >
                          <div className="activity-card__main">
                            <span
                              className="activity-card__handle"
                              title="Drag to reorder or move"
                              aria-hidden="true"
                            >
                              ⋮⋮
                            </span>
                            <div>
                              <p className="activity-card__title">{activity.title}</p>
                              <span className="activity-card__time">
                                {activity.time}
                              </span>
                            </div>
                          </div>

                          <div className="activity-card__actions">
                            <select
                              aria-label={`Move ${activity.title} to another day`}
                              className="activity-move-select"
                              value={day.id}
                              onChange={(e) =>
                                moveActivity(day.id, activity.id, e.target.value, null)
                              }
                            >
                              {itinerary.map((optionDay) => (
                                <option key={optionDay.id} value={optionDay.id}>
                                  {optionDay.title}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              className="btn-outline btn-sm"
                              onClick={() => removeActivity(day.id, activity.id)}
                            >
                              Remove
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default ItineraryPage;
