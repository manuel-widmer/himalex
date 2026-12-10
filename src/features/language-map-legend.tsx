type LanguageMapLegendProps = {
  statusColors?: ReadonlyArray<readonly [label: string, color: string]>
}

export function LanguageMapLegend({ statusColors }: LanguageMapLegendProps) {
  return (
    <div
      role="group"
      aria-label="Map legend"
      className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 text-sm"
    >
      {statusColors && (
        <>
          <span className="font-bold">Reflex status:</span>
          <ul
            aria-label="Reflex status"
            className="flex flex-wrap gap-x-4 gap-y-2"
          >
            {statusColors.map(([label, color]) => (
              <li key={label} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-3 w-5 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {label}
              </li>
            ))}
          </ul>
        </>
      )}
      <>
        <span className="font-bold">Genetic affiliation:</span>
        <ul aria-label="Language group" className="flex gap-4">
          <li className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-4 rounded-full border bg-white"
            />
            WWH
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-4 bg-white border" />
            EWH
          </li>
        </ul>
      </>
    </div>
  )
}
