import React, { useState } from 'react';
import MapView from '../components/MapView';
import PublicChatbot from "../components/PublicChatbot";
import '../css/Home.css';
const Home = () => {
  const [is3DView, setIs3DView] = useState(false);
  const toggleView = () => {
    setIs3DView(!is3DView);
  }
  return (
    <div className="home-container">
      <button className="toggle-view-button" onClick={toggleView} >
        {is3DView ? "Switch to 2D View" : "Switch to 3D View"}
      </button>
      <main className="map-wrapper">
        <MapView
          enabled3D={is3DView} />
      </main>
      <PublicChatbot />
    </div>
  );
};



export default Home;
