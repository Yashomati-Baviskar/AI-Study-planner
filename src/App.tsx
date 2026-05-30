import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Analyzer from './pages/Analyzer';
import Learning from './pages/Learning';
import Rewards from './pages/Rewards';
import Settings from './pages/Settings';
import { useStore } from './store';

function App() {
  const theme = useStore(state => state.theme);
  const setTheme = useStore(state => state.setTheme);

  useEffect(() => {
    // Initialize theme on app load
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analyzer" element={<Analyzer />} />
          <Route path="/learning" element={<Learning />} />
          <Route path="/rewards" element={<Rewards />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
