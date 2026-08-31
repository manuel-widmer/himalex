import { GeoJSON, MapContainer, TileLayer } from 'react-leaflet'
import type { GeoJsonObject } from 'geojson'
import stateBorders from '@/data/map/ne_10m_admin_0_boundary_lines_land.json'
import 'leaflet/dist/leaflet.css'

const ESRI_API_KEY = import.meta.env.VITE_ESRI_API_KEY
const geoJsonBorders = stateBorders as GeoJsonObject

export function LanguageMap() {
  return (
    <MapContainer
      center={[31.55, 78.41]}
      zoom={7}
      scrollWheelZoom={false}
      className="h-125 w-full"
    >
      <TileLayer
        url={`https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token=${ESRI_API_KEY}`}
        attribution="Esri and data providers"
      />
      <GeoJSON
        data={geoJsonBorders}
        style={{
          color: 'white',
          weight: 2,
          opacity: 0.8,
          fillOpacity: 0,
        }}
      />
    </MapContainer>
  )
}
