import { Link } from 'react-router-dom';
import './Footer.css';

const CURRENT_YEAR = new Date().getFullYear();

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__grid">
          <div>
            <div className="footer__brand-name">🧭 TravelPlanner</div>
            <p className="footer__brand-desc">
              Your simple travel companion for organizing itineraries, exploring
              destinations, and preparing for memorable trips.
            </p>
          </div>

          <div>
            <h4 className="footer__heading">Navigation</h4>
            <Link to="/" className="footer__link">Home</Link>
            <Link to="/my-trip" className="footer__link">My Trip</Link>
            <Link to="/itinerary" className="footer__link">Itinerary</Link>
          </div>

          <div>
            <h4 className="footer__heading">Plan</h4>
            <Link to="/" className="footer__link">Search Flights &amp; Hotels</Link>
            <Link to="/my-trip" className="footer__link">Trip Summary</Link>
          </div>

          <div>
            <h4 className="footer__heading">Info</h4>
            <Link to="/about" className="footer__link">About</Link>
            <Link to="/itinerary" className="footer__link">Day-Wise Planner</Link>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {CURRENT_YEAR} TravelPlanner. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
