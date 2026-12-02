const stations = {
  helsinki: [60.1719, 24.9414],
  espoo: [60.2052, 24.6563],
  vantaa: [60.2924, 25.0443],
};
const origin = document.querySelector("#origin");
const locate = document.querySelector("#locate");
const status = document.querySelector("#status");
const results = document.querySelector("#results");
let directory = [];
let requestId = 0;

const radians = (degrees) => (degrees * Math.PI) / 180;
function measure([lat, lon], place) {
  const start = radians(lat);
  const end = radians(place.lat);
  const dx = radians(place.lon - lon);
  const a =
    Math.sin((end - start) / 2) ** 2 + Math.cos(start) * Math.cos(end) * Math.sin(dx / 2) ** 2;
  const distance = 12742000 * Math.asin(Math.sqrt(Math.min(1, a)));
  const bearing = Math.atan2(
    Math.sin(dx) * Math.cos(end),
    Math.cos(start) * Math.sin(end) - Math.sin(start) * Math.cos(end) * Math.cos(dx),
  );
  return { ...place, distance, bearing };
}
function distanceLabel(meters) {
  return meters < 1000 ? Math.round(meters) + " m" : (meters / 1000).toFixed(1) + " km";
}
function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}
function show(point, label) {
  const nearby = directory
    .map((place) => measure(point, place))
    .filter((place) => place.distance <= 25000)
    .sort((a, b) => a.distance - b.distance || a.id - b.id)
    .slice(0, 5);
  results.hidden = !nearby.length;
  if (!nearby.length) {
    status.textContent =
      "No listed pharmacy within 25 km. This directory covers the Helsinki region. Choose a station to explore it.";
    return;
  }
  status.textContent = "";
  document.querySelector("#results-title").textContent = "Near " + label;
  const list = document.querySelector("#list");
  const radar = document.querySelector("#radar");
  list.replaceChildren();
  radar.querySelectorAll(".pin").forEach((pin) => pin.remove());
  const radius = Math.max(100, Math.ceil(nearby.at(-1).distance / 100) * 100);
  nearby.forEach((place, index) => {
    const row = element("article", "", "row");
    const info = element("div", "");
    const link = element("a", "Directions");
    link.href =
      "https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=" +
      place.lat +
      "," +
      place.lon;
    link.setAttribute("aria-label", "Directions to " + place.name);
    info.append(
      element("h3", place.name),
      element("p", [place.address, place.city].filter(Boolean).join(", ")),
      link,
    );
    row.append(
      element("span", String(index + 1), "rank"),
      info,
      element("span", distanceLabel(place.distance), "distance"),
    );
    list.append(row);
    const pin = element("span", String(index + 1), index === 0 ? "pin first" : "pin");
    const offset = (42 * place.distance) / radius;
    pin.style.left = 50 + offset * Math.sin(place.bearing) + "%";
    pin.style.top = 50 - offset * Math.cos(place.bearing) + "%";
    radar.append(pin);
  });
  document.querySelector("#scale").textContent =
    "Starting point at center · Outer ring " + distanceLabel(radius);
}
function showStation() {
  requestId++;
  locate.disabled = false;
  show(stations[origin.value], origin.selectedOptions[0].textContent);
}
origin.addEventListener("change", showStation);
locate.addEventListener("click", () => {
  if (!navigator.geolocation) {
    status.textContent =
      "Location is unavailable in this browser. Choose a station below the location button.";
    return;
  }
  const id = ++requestId;
  locate.disabled = true;
  status.textContent = "Finding your location…";
  navigator.geolocation.getCurrentPosition(
    (position) => {
      if (id !== requestId) return;
      locate.disabled = false;
      origin.selectedIndex = -1;
      show([position.coords.latitude, position.coords.longitude], "your location");
    },
    (error) => {
      if (id !== requestId) return;
      locate.disabled = false;
      status.textContent =
        error.code === 1
          ? "Location access is off. Choose a station, or allow location in your browser and retry."
          : "Your location could not be found. Try again or choose a station.";
    },
    { timeout: 10000, maximumAge: 0 },
  );
});
try {
  const response = await fetch("./pharmacies.json");
  if (!response.ok) throw new Error("Directory unavailable");
  directory = await response.json();
  showStation();
} catch {
  status.textContent = "The pharmacy directory could not load. Reload the page to try again.";
  locate.disabled = origin.disabled = true;
}
