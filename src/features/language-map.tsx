import { divIcon } from 'leaflet'
import { useId } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { GeoJSON, MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import type { ReactNode } from 'react'
import type { GeoJsonObject } from 'geojson'
import type { Language } from '@/server/functions/languages/get-languages-list.function'
import stateBorders from '@/data/map/ne_10m_admin_0_boundary_lines_land.json'
import 'leaflet/dist/leaflet.css'

const ESRI_API_KEY = import.meta.env.VITE_ESRI_API_KEY
const geoJsonBorders = stateBorders as GeoJsonObject

type LanguageMapProps = {
  languages: Array<Language>
  getMarkerColor?: (language: Language) => string | ReadonlyArray<string>
  renderPopupContent?: (language: Language) => ReactNode
}

export function LanguageMap({
  languages,
  getMarkerColor,
  renderPopupContent,
}: LanguageMapProps) {
  const mapId = useId()
  const locatedLanguages = languages.filter(
    (
      language,
    ): language is Language & {
      latitude: number
      longitude: number
    } => language.latitude !== null && language.longitude !== null,
  )

  return (
    <div className="space-y-2">
      <p>Circle: WWH. Square: EWH.</p>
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
        {locatedLanguages.map((language) => {
          const color = getMarkerColor?.(language) ?? 'red'
          const colors = typeof color === 'string' ? [color] : color
          const gradientId = `${mapId}-marker-${language.id}`
          const icon = divIcon({
            className: '',
            iconSize: [16, 16],
            iconAnchor: [8, 8],
            popupAnchor: [0, -8],
            html: renderToStaticMarkup(
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill={
                  colors.length > 1
                    ? `url(#${gradientId})`
                    : (colors[0] ?? 'red')
                }
                fillOpacity={0.8}
                stroke="white"
                strokeWidth="2"
                aria-hidden="true"
              >
                {colors.length > 1 && (
                  <defs>
                    <linearGradient
                      id={gradientId}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      {colors.flatMap((fill, index) => [
                        <stop
                          key={`${index}-start`}
                          offset={index / colors.length}
                          stopColor={fill}
                        />,
                        <stop
                          key={`${index}-end`}
                          offset={(index + 1) / colors.length}
                          stopColor={fill}
                        />,
                      ])}
                    </linearGradient>
                  </defs>
                )}
                {language.clade === 'Eastern West Himalayish' ? (
                  <rect x="1" y="1" width="14" height="14" />
                ) : (
                  <circle cx="8" cy="8" r="7" />
                )}
              </svg>,
            ),
          })

          return (
            <Marker
              key={language.id}
              position={[language.latitude, language.longitude]}
              icon={icon}
              title={language.name}
              alt={language.name}
            >
              <Popup>
                <strong>{language.name}</strong>
                {renderPopupContent?.(language)}
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
