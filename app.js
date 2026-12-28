const statusText = document.getElementById("status");
const message = document.getElementById("message");
const distanceText = document.getElementById("distance");
const accuracyText = document.getElementById("accuracy");

const map = L.map("map").setView([22.9734, 78.6569], 5);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
  maxZoom: 19
}).addTo(map);

let myPosition = null;
let myMarker = null;
let accuracyCircle = null;
let destinationMarker = null;
let routeLayer = null;
let watchId = null;

let navigationSteps = [];
let currentStepIndex = 0;
let lastAnnouncedStep = -1;
document.getElementById("gpsBtn").addEventListener("click", startGPS);
function getHindiInstruction(step) {
  function calculateDistance(lat1, lon1, lat2, lon2)
  function trackNextTurn() {
    if (!voiceNavigation) return;

  if (!myPosition || navigationSteps.length === 0) {
    return;
  }

  const step = navigationSteps[currentStepIndex];

  if (!step) return;

  const turnLocation = step.maneuver.location;

  const distance = calculateDistance(
    myPosition[0],
    myPosition[1],
    turnLocation[1],
    turnLocation[0]
  );

  const nextTurnText = document.getElementById("nextTurn");

  if (nextTurnText) {
    nextTurnText.textContent =
      distance >= 1000
        ? (distance / 1000).toFixed(1) + " km"
        : Math.round(distance) + " m";
  }

  if (distance <= 120 && lastAnnouncedStep !== currentStepIndex) {
  lastAnnouncedStep = currentStepIndex;

  if (step.maneuver.type === "arrive") {
    speakHindi("Aap apni manzil par pahunch gaye hain.");
    navigationSteps = [];
    voiceNavigation = false;
    return;
  }

  speakHindi(getHindiInstruction(step));
  currentStepIndex++;
}
}
  {
  const earthRadius = 6371000;

  const toRadians = degrees => degrees * Math.PI / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
}
const maneuver = step.maneuver;
  const type = maneuver.type;
  const modifier = maneuver.modifier || "";

  if (type === "arrive") {
    return "Aap apni manzil par pahunch gaye hain.";
  }

  if (modifier.includes("left")) {
    return "Aage jaakar baayen muden.";
  }

  if (modifier.includes("right")) {
    return "Aage jaakar daayen muden.";
  }

  if (type === "roundabout" || type === "rotary") {
    return "Aage gol chakkar se niklen.";
  }

  if (type === "depart" || type === "continue" ||
      type === "new name" || type === "end of road") {
    return "Seedhe chalte rahen.";
  }

  return "Aage badhte rahen.";
}
function startGPS() {
  if (!navigator.geolocation) {
    message.textContent = "GPS is not supported by this browser.";
    return;
  }

  if (watchId !== null) {
    message.textContent = "Live GPS is already running.";
    return;
  }

  message.textContent = "Requesting location permission...";

  watchId = navigator.geolocation.watchPosition(
    updateLocation,
    locationError,
    {
      enableHighAccuracy: true,
      maximumAge: 3000,
      timeout: 15000
    }
  );
}

function updateLocation(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;
  const accuracy = position.coords.accuracy;

  myPosition = [lat, lon];

  if (!myMarker) {
    myMarker = L.marker(myPosition)
      .addTo(map)
      .bindPopup("Your live location");
  } else {
    myMarker.setLatLng(myPosition);
  }

  if (!accuracyCircle) {
    accuracyCircle = L.circle(myPosition, {
      radius: accuracy,
      color: "#168be0"
    }).addTo(map);
  } else {
    accuracyCircle.setLatLng(myPosition);
    accuracyCircle.setRadius(accuracy);
  }

  map.setView(myPosition, 16);

  statusText.textContent = "● GPS LIVE";
  statusText.style.color = "#35df9b";

  accuracyText.textContent = Math.round(accuracy) + " m";
  message.textContent = "Your live location is updating.";

  if (window.currentDestination) {
  if (!routeLayer) {
    calculateRoute();
  } else {
    trackNextTurn();
  }
}
}

function locationError(error) {
  const errors = {
    1: "Location permission denied. Please allow GPS access.",
    2: "Location unavailable. Check your GPS.",
    3: "GPS request timed out. Try again."
  };

  statusText.textContent = "GPS ERROR";
  message.textContent = errors[error.code] || "Unable to get location.";

  watchId = null;
}

document.getElementById("searchBtn").addEventListener("click", searchPlace);

document.getElementById("searchInput").addEventListener("keydown", event => {
  if (event.key === "Enter") searchPlace();
});

async function searchPlace() {
  const query = document.getElementById("searchInput").value.trim();

  if (!query) {
    message.textContent = "Please enter a destination.";
    return;
  }

  message.textContent = "Searching location...";

  try {
    const url = "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
      encodeURIComponent(query);

    const response = await fetch(url);
    if (!response.ok) throw new Error("Search service unavailable");

    const results = await response.json();

    if (!results.length) {
      message.textContent = "Location not found. Try another search.";
      return;
    }

    const place = results[0];
    window.currentDestination = [
      Number(place.lat),
      Number(place.lon)
    ];

    if (destinationMarker) map.removeLayer(destinationMarker);

    destinationMarker = L.marker(window.currentDestination)
      .addTo(map)
      .bindPopup(place.display_name)
      .openPopup();

    map.setView(window.currentDestination, 14);

    message.textContent = "Destination found: " + place.display_name;

    if (myPosition) calculateRoute();
    else distanceText.textContent = "-- km";

  } catch (error) {
    message.textContent = "Search failed. Check your internet and try again.";
  }
}

async function calculateRoute() {
  if (!myPosition || !window.currentDestination) return;

  try {
    const start = myPosition;
    const end = window.currentDestination;

    const url =
  `https://router.project-osrm.org/route/v1/driving/` +
  `${start[1]},${start[0]};${end[1]},${end[0]}` +
  `?overview=full&geometries=geojson&steps=true`;

    const response = await fetch(url);
    if (!response.ok) throw new Error("Route service unavailable");

    const data = await response.json();

    if (!data.routes || !data.routes.length) {
      message.textContent = "No driving route found.";
      return;
    }

    const route = data.routes[0];
    const etaElement = document.getElementById("eta");

if (etaElement) {
  const totalMinutes = Math.ceil(route.duration / 60);

  if (totalMinutes >= 60) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    etaElement.textContent = hours + " hr " + minutes + " min";
  } else {
    etaElement.textContent = totalMinutes + " min";
  }
}
    navigationSteps = route.legs[0].steps.filter(step => {
  return step.maneuver &&
         step.maneuver.location &&
         step.maneuver.type !== "depart";
});

currentStepIndex = 0;
lastAnnouncedStep = -1;

    distanceText.textContent =
      (route.distance / 1000).toFixed(2) + " km";

    if (routeLayer) map.removeLayer(routeLayer);

    routeLayer = L.geoJSON(route.geometry, {
      style: {
        color: "#168be0",
        weight: 6
      }
    }).addTo(map);

    const bounds = L.latLngBounds(start, end);
    map.fitBounds(bounds, { padding: [35, 35] });

    message.textContent = "Road distance calculated. GPS is active.";

  } catch (error) {
    message.textContent =
      "Route unavailable. Check your internet connection.";
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => console.log("Service worker error:", error));
  });
}
let voiceNavigation = false;

function speakHindi(text) {
  if (!("speechSynthesis" in window)) {
    message.textContent = "Voice not supported.";
    return;
  }

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "hi-IN";
  speech.rate = 0.9;

  window.speechSynthesis.speak(speech);
}

document.getElementById("voiceBtn")
  .addEventListener("click", () => {

    if (!myPosition || !window.currentDestination) {
      message.textContent =
        "First enable GPS and search a destination.";
      return;
    }

    voiceNavigation = true;

    speakHindi(
      "RAAHI mein aapka swagat hai. Navigation shuru ho rahi hai."
    );

    message.textContent = "Voice navigation activated.";
  });