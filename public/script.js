// Dimensions de l'image
var imageWidth = 1920;
var imageHeight = 1080;

// Initialisation Leaflet
var map = L.map('map', {
    crs: L.CRS.Simple,
    zoomControl: false,
    dragging: true,
    scrollWheelZoom: false,
    touchZoom: false,
    doubleClickZoom: false
});


// Ajout image
L.imageOverlay("images/decouverte-milieu.jpg", [[0, 0], [imageHeight, imageWidth]]).addTo(map);

// ---------------- Responsive map ----------------
function adjustMap() {
    var W = window.innerWidth;
    var H = window.innerHeight;
    var portrait = H > W;

    if (portrait) {
        map.dragging.enable();
        var zoom = Math.log2(H / imageHeight);
        map.setMinZoom(zoom - 0.1);
        map.setMaxZoom(zoom + 0.1);
        map.setZoom(zoom, { animate: false });
        map.setView([imageHeight / 2, imageWidth / 2], zoom);
        map.setMaxBounds([[-1, 0], [imageHeight + 1, imageWidth]]);
    } else {
        map.dragging.disable();
        var zoom = Math.log2(Math.min(W / imageWidth, H / imageHeight));
        map.setMinZoom(zoom - 0.1);
        map.setMaxZoom(zoom + 0.1);
        map.setZoom(zoom, { animate: false });
        map.setView([imageHeight / 2, imageWidth / 2], zoom);
        map.setMaxBounds([[0, 0], [imageHeight, imageWidth]]);

        // En mode paysage, zoomer l'image pour occuper mieux l'écran
        map.setZoom(2, { animate: false }); // Par exemple, un zoom 2x pour l'image
    }
}

map.on("drag", () => {
    if (window.innerHeight > window.innerWidth) {
        var c = map.getCenter();
        var mid = imageHeight / 2;
        if (Math.abs(c.lat - mid) > 4) {
            map.panTo([mid, c.lng], { animate: false });
        }
    }
});

// ---------------- Markers ----------------
var markers = [
    { position: [450, 1000], radius: 30, popupId: "popup-1" },
    { position: [340, 510], radius: 30, popupId: "popup-2" },
    { position: [470, 1530], radius: 30, popupId: "popup-3" },
    { position: [570, 1180], radius: 30, popupId: "popup-4" }
];

// Récupération popups
var popupTemplates = {};

fetch("popups.html")
    .then(r => r.text())
    .then(html => {
        var temp = document.createElement("div");
        temp.innerHTML = html;

        temp.querySelectorAll(".popup-template").forEach(el => {
            popupTemplates[el.id] = el.innerHTML;
        });

        createMarkers();
    });

// ---------------- Popup custom ----------------
var fullscreenPopup = document.getElementById("popup-fullscreen");
var popupContentDiv = document.getElementById("popup-content-html");
var popupCloseBtn = document.getElementById("popup-close-btn");

popupCloseBtn.addEventListener("click", () => {
    fullscreenPopup.classList.remove("show");
});

// ---------------- Markers interactifs ----------------
function createMarkers() {
    markers.forEach(m => {
        var circle = L.circle(m.position, {
            color: "white",
            fillColor: "white",
            fillOpacity: 0.6,
            radius: m.radius,
            weight: 3
        }).addTo(map);

        circle.on("click", () => {
            popupContentDiv.innerHTML = popupTemplates[m.popupId] || "Erreur chargement contenu.";
            fullscreenPopup.classList.add("show");
        });
    });
}

// Init
adjustMap();
window.addEventListener("resize", () => setTimeout(adjustMap, 20));
window.addEventListener("orientationchange", () => setTimeout(adjustMap, 120));
