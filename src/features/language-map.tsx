import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Popup,
  TileLayer,
} from 'react-leaflet'
import type { GeoJsonObject } from 'geojson'
import type { Language } from '@/server/functions/languages/get-languages-list.function'
import stateBorders from '@/data/map/ne_10m_admin_0_boundary_lines_land.json'
import 'leaflet/dist/leaflet.css'

const ESRI_API_KEY = import.meta.env.VITE_ESRI_API_KEY
const geoJsonBorders = stateBorders as GeoJsonObject

type LanguageMapProps = {
  languages: Array<Language>
}

export function LanguageMap({ languages }: LanguageMapProps) {
  const locatedLanguages = languages.filter(
    (
      language,
    ): language is Language & {
      latitude: number
      longitude: number
    } => language.latitude !== null && language.longitude !== null,
  )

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
      {locatedLanguages.map((language) => (
        <CircleMarker
          key={language.id}
          center={[language.latitude, language.longitude]}
          radius={7}
          pathOptions={{
            color: 'white',
            fillColor: 'red',
            fillOpacity: 0.8,
            weight: 2,
          }}
        >
          <Popup>
            <strong>{language.name}</strong>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}
