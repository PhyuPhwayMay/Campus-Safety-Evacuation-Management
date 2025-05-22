import React from 'react';
import MapView from '../components/MapView';
import '../css/Home.css'; 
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
