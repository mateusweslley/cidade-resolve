import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import { fetchOcorrencias } from '../services/ocorrenciasService';
import Card from '../components/Card';
import styles from '../styles/MapPage.module.css';
import 'leaflet/dist/leaflet.css';

const defaultCenter = [-3.7319, -38.5267];

const markerIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function MapPage() {
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data } = await fetchOcorrencias({ porPagina: 100 });
      const filtered = (data || []).filter((o) => o.latitude && o.longitude);
      setPoints(filtered);
      setLoading(false);
    };
    load();
  }, []);

  const countByStatus = useMemo(() => {
    const counts = {};
    points.forEach((item) => {
      counts[item.status] = (counts[item.status] || 0) + 1;
    });
    return counts;
  }, [points]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Mapa de ocorrências</h1>
        <p className={styles.subtitle}>
          Navegue pelos registros geolocalizados e veja o volume por status.
        </p>
      </div>

      <div className={styles.grid}>
        <Card className={styles.statsCard} title="Resumo">
          <div className={styles.statsList}>
            <div className={styles.statsItem}>
              <span className={styles.statsLabel}>Total de registros</span>
              <span className={styles.statsValue}>{points.length.toLocaleString('pt-BR')}</span>
            </div>
            {Object.entries(countByStatus).map(([status, count]) => (
              <div key={status} className={styles.statsItem}>
                <span className={styles.statsLabel}>{status}</span>
                <span className={styles.statsValue}>{count.toLocaleString('pt-BR')}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className={styles.mapCard} title="Mapa">
          <div className={styles.mapContainer}>
            <MapContainer center={defaultCenter} zoom={12} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {points.map((point) => (
                <Marker
                  key={point.id}
                  position={[point.latitude, point.longitude]}
                  icon={markerIcon}
                >
                  <Popup>
                    <strong>{point.titulo}</strong>
                    <br />
                    {point.categoria}
                    <br />
                    {point.bairro}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
            {loading && <div className={styles.loadingOverlay}>Carregando mapa...</div>}
          </div>
        </Card>
      </div>
    </div>
  );
}
