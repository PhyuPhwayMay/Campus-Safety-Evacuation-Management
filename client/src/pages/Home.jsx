import React from 'react';
import MapView from '../components/MapView';
import '../css/Home.css'; // We'll add this for styling

const Home = () => {
  return (
    <div className="home-container">
      
      <main className="map-wrapper">
        <MapView />
      </main>
    </div>
  );
};

export default Home;
