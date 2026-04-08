let map;
let markersLayer;
let pointsCache = [];

function initMap() {
  map = L.map("map").setView([10.8785, 106.7570], 14);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  markersLayer = L.layerGroup().addTo(map);
}

function popupHtml(p) {
  const safe = (s) => (s ?? "").toString();
  return `
    <div style="min-width:220px">
      <div style="font-weight:700;margin-bottom:6px">${safe(p.name)}</div>
      <div><b>Mã điểm:</b> ${safe(p.code)}</div>
      <div><b>Địa chỉ:</b> ${safe(p.address)}</div>
      <div><b>Thời gian thu gom:</b> ${safe(p.collect_time)}</div>
      ${p.note ? `<div><b>Ghi chú:</b> ${safe(p.note)}</div>` : ""}
      <div style="margin-top:6px;font-size:11px;color:#666">
        Cập nhật: ${p.updated_at ? new Date(p.updated_at).toLocaleString("vi-VN") : ""}
      </div>
    </div>
  `;
}

function renderMarkers(points) {
  markersLayer.clearLayers();
  points.forEach((p) => {
    const marker = L.marker([Number(p.lat), Number(p.lng)]);
    marker.bindPopup(popupHtml(p));
    marker.on("click", () => highlightInList(p.id));
    marker.addTo(markersLayer);
  });
}

function renderList(points) {
  const list = document.getElementById("list");
  list.innerHTML = "";

  points.forEach((p) => {
    const div = document.createElement("div");
    div.className = "card";
    div.dataset.id = p.id;

    div.innerHTML = `
      <div class="name">${p.name}</div>
      <div class="meta"><b>Địa chỉ:</b> ${p.address}</div>
      <div class="meta"><b>Thời gian:</b> ${p.collect_time}</div>
    `;

    div.addEventListener("click", () => {
      map.setView([Number(p.lat), Number(p.lng)], 17, { animate: true });
      markersLayer.eachLayer((layer) => {
        const ll = layer.getLatLng();
        if (ll.lat === Number(p.lat) && ll.lng === Number(p.lng)) layer.openPopup();
      });
      highlightInList(p.id);
    });

    list.appendChild(div);
  });
}

function highlightInList(id) {
  document.querySelectorAll(".card").forEach((c) => {
    c.style.outline = c.dataset.id == id ? "2px solid #111" : "none";
  });
}

async function loadPoints() {
  const res = await fetch("/api/points");
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "Load failed");

  pointsCache = json.data;

  // Auto zoom đến tất cả điểm
  if (pointsCache.length > 0) {
    const bounds = L.latLngBounds(pointsCache.map(p => [Number(p.lat), Number(p.lng)]));
    map.fitBounds(bounds.pad(0.2));
  }

  applyFilterAndRender();
}

function applyFilterAndRender() {
  const q = (document.getElementById("q").value || "").trim().toLowerCase();
  const filtered = !q
    ? pointsCache
    : pointsCache.filter((p) =>
        (p.name || "").toLowerCase().includes(q) ||
        (p.address || "").toLowerCase().includes(q) ||
        (p.code || "").toLowerCase().includes(q)
      );

  renderMarkers(filtered);
  renderList(filtered);
}

document.addEventListener("DOMContentLoaded", async () => {
  initMap();

  document.getElementById("q").addEventListener("input", applyFilterAndRender);
  document.getElementById("btnReload").addEventListener("click", loadPoints);

  try {
    await loadPoints();
  } catch (e) {
    alert("Không tải được dữ liệu điểm. Kiểm tra server/MySQL nhé!");
    console.error(e);
  }
});
