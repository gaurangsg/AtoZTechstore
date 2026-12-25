import { useEffect, useRef } from 'react';
import { MapPin, PackageCheck, TrendingUp } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const orderRegions = [
  { name: 'Maharashtra', count: 105, center: [19.5, 75.5], spread: [1.15, 1.55] },
  { name: 'Uttar Pradesh', count: 82, center: [26.8, 80.8], spread: [.8, 1.25] },
  { name: 'Tamil Nadu', count: 65, center: [11.0, 78.4], spread: [.8, 1.35] },
  { name: 'Karnataka', count: 62, center: [15.3, 76.1], spread: [1.05, 1.4] },
  { name: 'Gujarat', count: 48, center: [22.4, 71.8], spread: [1.1, 1.35] },
  { name: 'West Bengal', count: 47, center: [23.0, 87.8], spread: [.9, .8] },
  { name: 'Rajasthan', count: 43, center: [26.7, 73.8], spread: [1.55, 1.7] },
  { name: 'Telangana', count: 42, center: [17.8, 79.2], spread: [.75, .9] },
  { name: 'Madhya Pradesh', count: 38, center: [23.5, 78.3], spread: [1.05, 1.45] },
  { name: 'Bihar', count: 35, center: [25.9, 85.3], spread: [.48, .95] },
  { name: 'Andhra Pradesh', count: 34, center: [16.2, 80.2], spread: [.95, 1.1] },
  { name: 'Kerala', count: 28, center: [10.4, 76.2], spread: [.85, .28] },
  { name: 'Haryana', count: 27, center: [29.1, 76.1], spread: [.45, .65] },
  { name: 'Punjab', count: 25, center: [31.0, 75.3], spread: [.4, .6] },
  { name: 'Odisha', count: 24, center: [20.5, 84.4], spread: [.75, .75] },
  { name: 'Assam', count: 18, center: [26.2, 92.8], spread: [.45, 1.2] },
  { name: 'Jharkhand', count: 18, center: [23.6, 85.4], spread: [.42, .62] },
  { name: 'Chhattisgarh', count: 16, center: [21.3, 81.8], spread: [.7, .7] },
  { name: 'Uttarakhand', count: 12, center: [30.1, 79.1], spread: [.35, .6] },
  { name: 'Himachal Pradesh', count: 8, center: [31.8, 77.2], spread: [.4, .65] },
  { name: 'Goa', count: 7, center: [15.4, 74.0], spread: [.1, .08] },
  { name: 'Manipur', count: 4, center: [24.7, 93.9], spread: [.18, .18] },
  { name: 'Meghalaya', count: 4, center: [25.5, 91.3], spread: [.13, .42] },
  { name: 'Tripura', count: 4, center: [23.8, 91.6], spread: [.12, .12] },
  { name: 'Arunachal Pradesh', count: 3, center: [28.2, 94.5], spread: [.3, .8] },
  { name: 'Nagaland', count: 3, center: [26.1, 94.2], spread: [.22, .2] },
  { name: 'Mizoram', count: 2, center: [23.3, 92.8], spread: [.25, .12] },
  { name: 'Sikkim', count: 2, center: [27.5, 88.5], spread: [.1, .1] },
  { name: 'Delhi', count: 30, center: [28.6, 77.2], spread: [.06, .08] },
  { name: 'Jammu & Kashmir', count: 12, center: [33.7, 75.5], spread: [.75, 1.1] },
  { name: 'Chandigarh', count: 5, center: [30.7, 76.8], spread: [.025, .025] },
  { name: 'Puducherry', count: 4, center: [11.9, 79.8], spread: [.035, .06] },
  { name: 'Dadra & Nagar Haveli and Daman & Diu', count: 2, center: [20.3, 72.9], spread: [.08, .12] },
  { name: 'Ladakh', count: 1, center: [34.2, 77.7], spread: [.1, .1] },
  { name: 'Andaman & Nicobar Islands', count: 1, center: [11.7, 92.7], spread: [.1, .1] },
  { name: 'Lakshadweep', count: 1, center: [10.5, 72.6], spread: [.05, .05] }
];

const totalOrders = orderRegions.reduce((total, region) => total + region.count, 0);
const goldenAngle = Math.PI * (3 - Math.sqrt(5));

function pointForOrder(region, regionIndex, orderIndex) {
  const ratio = Math.sqrt((orderIndex + 0.5) / region.count);
  const angle = orderIndex * goldenAngle + regionIndex * 0.61;
  return [
    region.center[0] + Math.sin(angle) * region.spread[0] * ratio,
    region.center[1] + Math.cos(angle) * region.spread[1] * ratio
  ];
}

export default function CustomerReachMap() {
  const elementRef = useRef(null);

  useEffect(() => {
    if (!elementRef.current) return undefined;
    const indiaBounds = L.latLngBounds([[6.4, 68.0], [37.2, 97.5]]);
    const map = L.map(elementRef.current, {
      center: [22.5, 82.5],
      zoom: 4.5,
      minZoom: 4,
      maxZoom: 8,
      maxBounds: L.latLngBounds([[3.5, 65.0], [39.5, 101.0]]),
      maxBoundsViscosity: 0.9,
      scrollWheelZoom: false,
      zoomControl: true
    });
    map.fitBounds(indiaBounds, { padding: [8, 8] });

    const darkTiles = map.createPane('darkOrderMapTiles');
    darkTiles.style.zIndex = '200';
    darkTiles.style.filter = 'invert(1) hue-rotate(180deg) brightness(.78) saturate(.7) contrast(.92)';
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      pane: 'darkOrderMapTiles',
      minZoom: 4,
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    const orderPins = L.layerGroup().addTo(map);
    orderRegions.forEach((region, regionIndex) => {
      for (let orderIndex = 0; orderIndex < region.count; orderIndex += 1) {
        L.circleMarker(pointForOrder(region, regionIndex, orderIndex), {
          radius: 2.5,
          color: '#b6ffd4',
          weight: 0.7,
          opacity: 0.9,
          fillColor: '#21df7a',
          fillOpacity: 0.9
        })
          .bindTooltip(`1 order · ${region.name}`, { direction: 'top', opacity: 0.95 })
          .addTo(orderPins);
      }
    });

    const resize = window.setTimeout(() => map.invalidateSize(), 0);
    return () => {
      window.clearTimeout(resize);
      map.remove();
    };
  }, []);

  return (
    <section className="customer-reach" aria-labelledby="customer-reach-title">
      <div className="customer-reach-copy">
        <span className="customer-reach-kicker"><MapPin size={15} aria-hidden="true" /> The AtoZ India movement</span>
        <h2 id="customer-reach-title">{totalOrders} orders. One pin each. All India.</h2>
        <p>From Uttar Pradesh, Bihar, Rajasthan, Madhya Pradesh and Maharashtra to homes across South India—AtoZ is moving nationwide.</p>
        <div className="customer-reach-stat">
          <span className="customer-reach-stat-icon"><TrendingUp size={20} aria-hidden="true" /></span>
          <div><strong>{totalOrders}</strong><span>orders across India</span></div>
        </div>
        <div className="customer-reach-proof"><PackageCheck size={17} aria-hidden="true" /><span>More useful finds, reaching more homes.</span></div>
      </div>
      <div className="customer-reach-map-wrap">
        <div className="customer-reach-map-heading"><span>{totalOrders} orders · one glowing pin each</span><span><i /> INDIA</span></div>
        <div className="customer-reach-map" ref={elementRef} aria-label="Interactive map showing AtoZ regional reach across India" />
        <small>State/UT totals supplied by AtoZ. Pins show approximate regional positions, never customer addresses.</small>
      </div>
    </section>
  );
}
