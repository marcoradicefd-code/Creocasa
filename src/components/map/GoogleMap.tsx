import { Navigation } from "lucide-react";

/**
 * Keyless Google Maps embed. We use the public embed endpoint (no API key, nothing
 * to leak) centred on a coordinate. A "directions" link opens the full Google Maps.
 * Marker positions are indicative of the area, not the exact address.
 */
export function GoogleMap({
  lat,
  lng,
  zoom = 14,
  label,
  height = "420px",
  showDirections = true,
}: {
  lat: number;
  lng: number;
  zoom?: number;
  label?: string;
  height?: string;
  showDirections?: boolean;
}) {
  const src = `https://maps.google.com/maps?q=${lat},${lng}&z=${zoom}&hl=it&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  return (
    <div className="overflow-hidden rounded-2xl border hairline bg-surface">
      <div style={{ height }} className="relative">
        <iframe
          src={src}
          title={label ?? "Mappa"}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="map-embed h-full w-full border-0"
          allowFullScreen
        />
      </div>
      {showDirections ? (
        <div className="flex items-center justify-between gap-3 border-t hairline px-4 py-3">
          <p className="text-xs text-mist">Posizione indicativa, riferita alla zona.</p>
          <a
            href={directions}
            target="_blank"
            rel="noopener noreferrer"
            className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-gold transition-opacity hover:opacity-80"
          >
            <Navigation className="h-3.5 w-3.5" aria-hidden />
            Indicazioni
          </a>
        </div>
      ) : null}
    </div>
  );
}
