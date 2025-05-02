import React from 'react';
import MapView from '../components/MapView';
import '../css/Home.css'; // We'll add this for styling

const Home = () => {
  return (
    <div className="home-container">
      <header className="header">
        <h1>Campus Safety Evacuation Simulation System</h1>
      </header>
      <main className="map-wrapper">
        <MapView />
      </main>
    </div>
  );
};

export default Home;
