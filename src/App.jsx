import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import Admin from './pages/Admin';
import Dashboard from './pages/Dashboard';
import Delivery from './pages/Delivery';
import FoundReport from './pages/FoundReport';
import Home from './pages/Home';
import LostReport from './pages/LostReport';
import Matches from './pages/Matches';
import Profile from './pages/Profile';
import Rewards from './pages/Rewards';
import Search from './pages/Search';
import { AppProvider } from './services/AppContext';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/lost" element={<LostReport />} />
              <Route path="/found" element={<FoundReport />} />
              <Route path="/matches" element={<Matches />} />
              <Route path="/search" element={<Search />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/rewards" element={<Rewards />} />
              <Route path="/delivery" element={<Delivery />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
