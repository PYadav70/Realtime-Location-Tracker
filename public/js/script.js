// public/js/script.js
// make sure <script src="/socket.io/socket.io.js"></script> is included in HTML before this file

const socket = io();

// Simple debug
socket.on("connect", () => {
  console.log("socket connected:", socket.id);
});
socket.on("disconnect", () => {
  console.log("socket disconnected");
});

// Initialize Leaflet map
const map = L.map("map").setView([0, 0], 2);

// Add a tile layer (OpenStreetMap)
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  maxZoom: 19,
}).addTo(map);

// Marker for this client (the one that will be moved when this device updates)
let myMarker = null;

// Optionally store markers for other clients keyed by socket id
const otherMarkers = {};

// When server broadcasts other clients' locations:
socket.on("location", (data) => {
  // data = { id: socketId, latitude, longitude, timestamp? }
  if (!data || !data.id) return;

  const { id, latitude, longitude } = data;
  // If the update is from this client, optionally ignore (or handle differently)
  if (id === socket.id) return;

  if (otherMarkers[id]) {
    otherMarkers[id].setLatLng([latitude, longitude]);
  } else {
    otherMarkers[id] = L.marker([latitude, longitude]).addTo(map).bindPopup(`User: ${id}`);
  }
});

// Geolocation watch
if ("geolocation" in navigator) {
  navigator.geolocation.watchPosition(
    (position) => {
      const { latitude, longitude } = position.coords;

      // Send to server
      socket.emit("send-location", { latitude, longitude });

      // Update own marker & center on map (optional)
      if (myMarker) {
        myMarker.setLatLng([latitude, longitude]);
      } else {
        myMarker = L.marker([latitude, longitude])
          .addTo(map)
          .bindPopup("You are here")
          .openPopup();
      }

      // Zoom/center (tweak behavior as desired)
      map.setView([latitude, longitude], 13);
    },
    (err) => {
      console.error("Geolocation error:", err);
    },
    {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    }
  );
} else {
  console.error("Geolocation is not supported by this browser.");
}

socket.on("user disconnect", (id)=>{
    if(markers[id]){
        map.removeLayers(markers[id]);
        delete markers[id];
    }
})
