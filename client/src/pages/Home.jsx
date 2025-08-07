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
      <div className='directory-header' style={{ backgroundColor: "#242424", color: "white" }}>
        <p style={{ margin: 0, fontWeight: 500 }}>This is an evacuation simulation system of Temasek Polytechnic. Please click on the route that is nearest to your location to get to evacuation zone.</p>
        <button className="toggle-view-button" onClick={toggleView} >
          {is3DView ? "Switch to 2D View" : "Switch to 3D View"}
        </button>
      </div>

      <main className="map-wrapper">
        <MapView
          enabled3D={is3DView} />
      </main>
      <PublicChatbot />
    </div>
  );
};



export default Home;
