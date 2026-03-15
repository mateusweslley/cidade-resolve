/**
 * CIDADE RESOLVE — MAPA.JS
 * Funções de mapa compartilhadas (uso interno)
 */

const FORTALEZA_COORDS = [-3.7319, -38.5267];
const ZOOM_INICIAL = 12;

const CORES_MARCADOR = {
  'Novo':         'blue',
  'Em análise':   'orange',
  'Em andamento': 'orange',
  'Resolvido':    'green',
  'Rejeitado':    'red',
  'Arquivado':    'grey'
};

function criarIconeMarcador(cor = 'blue') {
  return L.icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${cor}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
}
