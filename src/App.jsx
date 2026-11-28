import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TripProvider } from './context/TripContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import MyTripPage from './pages/MyTripPage';
import ItineraryPage from './pages/ItineraryPage';
import AboutPage from './pages/AboutPage';

import './styles/index.css';
import './styles/pages.css';

function App() {
  return (
    <TripProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/my-trip" element={<MyTripPage />} />
          <Route path="/itinerary" element={<ItineraryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </TripProvider>
  );
}

export default App;
