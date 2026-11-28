import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTrip } from '../context/useTrip';
import './Navbar.css';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { selectedFlight, selectedHotel } = useTrip();

  const selectedCount = (selectedFlight ? 1 : 0) + (selectedHotel ? 1 : 0);

  const toggleMenu = () => setMenuOpen((prev) => !prev);
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar__container">
        <Link to="/" className="navbar__logo" onClick={closeMenu}>
          <span className="navbar__logo-icon">🧭</span>
          TravelPlanner
        </Link>

        <button
          className="navbar__toggle"
          onClick={toggleMenu}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <div className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}>
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
            onClick={closeMenu}
          >
            Home
          </NavLink>
          <NavLink
            to="/my-trip"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
            onClick={closeMenu}
          >
            My Trip{selectedCount > 0 ? ` (${selectedCount})` : ''}
          </NavLink>
          <NavLink
            to="/itinerary"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
            onClick={closeMenu}
          >
            Itinerary
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
            onClick={closeMenu}
          >
            About
          </NavLink>
          <Link to="/my-trip" className="navbar__cta" onClick={closeMenu}>
            View Trip
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
