import {
  auth,
  registerUser,
  loginUser,
  logoutUser,
  addDonor,
  getDonors
} from "./firebase.js";

import { onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

// 38 TAMIL NADU DISTRICTS
const districts = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore",
  "Cuddalore", "Dharmapuri", "Dindigul", "Erode",
  "Kallakurichi", "Kancheepuram", "Karur", "Krishnagiri",
  "Madurai", "Mayiladuthurai", "Nagapattinam",
  "Kanniyakumari", "Namakkal", "Perambalur",
  "Pudukkottai", "Ramanathapuram", "Ranipet",
  "Salem", "Sivaganga", "Tenkasi", "Thanjavur",
  "Theni", "Thoothukudi", "Tiruchirappalli",
  "Tirunelveli", "Tirupathur", "Tiruppur",
  "Tiruvallur", "Tiruvannamalai", "Tiruvarur",
  "Vellore", "Viluppuram", "Virudhunagar",
  "The Nilgiris"
];

// MAP COORDINATES (approximate district locations)
const districtLocations = {
  "Ariyalur": [11.14, 79.08],
  "Chengalpattu": [12.69, 79.98],
  "Chennai": [13.08, 80.27],
  "Coimbatore": [11.01, 76.96],
  "Cuddalore": [11.75, 79.77],
  "Dharmapuri": [12.12, 78.16],
  "Dindigul": [10.36, 77.97],
  "Erode": [11.34, 77.72],
  "Kallakurichi": [11.74, 78.96],
  "Kancheepuram": [12.83, 79.70],
  "Karur": [10.96, 78.08],
  "Krishnagiri": [12.52, 78.21],
  "Madurai": [9.93, 78.12],
  "Mayiladuthurai": [11.10, 79.65],
  "Nagapattinam": [10.77, 79.84],
  "Kanniyakumari": [8.09, 77.54],
  "Namakkal": [11.22, 78.17],
  "Perambalur": [11.23, 78.88],
  "Pudukkottai": [10.38, 78.82],
  "Ramanathapuram": [9.36, 78.83],
  "Ranipet": [12.93, 79.33],
  "Salem": [11.66, 78.15],
  "Sivaganga": [9.84, 78.48],
  "Tenkasi": [8.96, 77.31],
  "Thanjavur": [10.79, 79.14],
  "Theni": [10.01, 77.48],
  "Thoothukudi": [8.76, 78.13],
  "Tiruchirappalli": [10.79, 78.70],
  "Tirunelveli": [8.71, 77.75],
  "Tirupathur": [12.50, 78.57],
  "Tiruppur": [11.11, 77.34],
  "Tiruvallur": [13.14, 79.91],
  "Tiruvannamalai": [12.23, 79.07],
  "Tiruvarur": [10.77, 79.63],
  "Vellore": [12.92, 79.13],
  "Viluppuram": [11.94, 79.49],
  "Virudhunagar": [9.58, 77.96],
  "The Nilgiris": [11.41, 76.69]
};

// ELEMENTS
const $ = id => document.getElementById(id);

function showSection(sectionId) {
  ["loginSection", "registerSection", "dashboardSection"]
    .forEach(id => $(id).classList.add("hidden"));

  $(sectionId).classList.remove("hidden");
}

// FILL DISTRICT DROPDOWNS
function loadDistricts() {
  ["donorDistrict", "searchDistrict"].forEach(id => {
    districts.forEach(district => {
      const option = document.createElement("option");
      option.value = district;
      option.textContent = district;
      $(id).appendChild(option);
    });
  });
}

// LOGIN
$("loginBtn").addEventListener("click", async () => {
  const email = $("loginEmail").value.trim();
  const password = $("loginPassword").value;

  try {
    await loginUser(email, password);
    $("loginMessage").textContent = "";
  } catch (error) {
    $("loginMessage").textContent = error.message;
  }
});

// REGISTER
$("registerBtn").addEventListener("click", async () => {
  const name = $("registerName").value.trim();
  const email = $("registerEmail").value.trim();
  const password = $("registerPassword").value;

  if (!name || !email || password.length < 6) {
    $("registerMessage").textContent =
      "Enter all details. Password must have at least 6 characters.";
    return;
  }

  try {
    await registerUser(name, email, password);
    $("registerMessage").textContent = "Registration successful!";
  } catch (error) {
    $("registerMessage").textContent = error.message;
  }
});

// NAVIGATION
$("showRegister").addEventListener("click", event => {
  event.preventDefault();
  showSection("registerSection");
});

$("showLogin").addEventListener("click", event => {
  event.preventDefault();
  showSection("loginSection");
});

// AUTH STATE
onAuthStateChanged(auth, user => {
  if (user) {
    showSection("dashboardSection");
    setTimeout(() => {
      if (map) map.invalidateSize();
    }, 100);
  } else {
    showSection("loginSection");
  }
});

// LOGOUT
$("logoutBtn").addEventListener("click", async () => {
  await logoutUser();
});

// DONOR REGISTRATION
$("donorBtn").addEventListener("click", async () => {
  const name = $("donorName").value.trim();
  const district = $("donorDistrict").value;
  const bloodGroup = $("donorBlood").value;
  const consent = $("donorConsent").checked;

  if (!name || !district || !bloodGroup) {
    $("donorMessage").textContent = "Fill all details.";
    return;
  }

  if (!consent) {
    $("donorMessage").textContent =
      "Please accept the consent before registering.";
    return;
  }

  try {
    await addDonor({ name, district, bloodGroup });

    $("donorMessage").textContent =
      "Donor registered successfully!";

    $("donorName").value = "";
    $("donorDistrict").value = "";
    $("donorBlood").value = "";
    $("donorConsent").checked = false;

  } catch (error) {
    $("donorMessage").textContent = error.message;
  }
});

// SEARCH DONORS
$("searchBtn").addEventListener("click", async () => {
  const district = $("searchDistrict").value;
  const bloodGroup = $("searchBlood").value;
  const results = $("donorResults");

  results.innerHTML = "";

  if (!district || !bloodGroup) {
    results.textContent = "Select district and blood group.";
    return;
  }

  try {
    const donors = await getDonors(district, bloodGroup);

    if (donors.length === 0) {
      results.textContent = "No matching donors found.";
      return;
    }

    donors.forEach(donor => {
      const card = document.createElement("div");
      card.className = "donor-card";

      const title = document.createElement("h3");
      title.textContent = donor.name;

      const group = document.createElement("p");
      group.textContent = "Blood Group: " + donor.bloodGroup;

      const place = document.createElement("p");
      place.textContent = "District: " + donor.district;

      card.append(title, group, place);
      results.appendChild(card);
    });

  } catch (error) {
    results.textContent = "Search error: " + error.message;
  }
});

// LEAFLET MAP
let map = null;

function initializeMap() {
  if (map || !window.L) return;

  map = L.map("map").setView([10.85, 78.65], 7);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18
  }).addTo(map);

  Object.entries(districtLocations).forEach(([district, coords]) => {
    L.marker(coords)
      .addTo(map)
      .bindPopup("<b>" + district + "</b>");
  });

  $("searchDistrict").addEventListener("change", () => {
    const district = $("searchDistrict").value;
    if (!district || !districtLocations[district]) return;

    const coords = districtLocations[district];

    map.flyTo(coords, 10);
    L.popup()
      .setLatLng(coords)
      .setContent("<b>" + district + "</b>")
      .openOn(map);

    $("mapMessage").textContent =
      "Showing location: " + district;
  });
}

// INITIALIZE
loadDistricts();
initializeMap();