import { ImageResponse } from "next/og";
import { AGENCY } from "@/lib/agency";

// OG image di default per la condivisione social (home + ogni pagina senza og:image propria;
// le schede immobile sovrascrivono con la foto di copertina). 1200x630, generata a build.
// I colori sono hex perche' ImageResponse (Satori) non vede i token Tailwind/--color-*;
// approssimano ink / gold / paper / mist del design system.
export const alt = "Creocasa — Agenzia immobiliare dal 1988, Solaro e Brianza Ovest";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "90px",
          background: "#0b0d12",
          color: "#f4f1ea",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 32,
            letterSpacing: 8,
            textTransform: "uppercase",
            color: "#caa64f",
          }}
        >
          Agenzia immobiliare dal {AGENCY.foundedYear}
        </div>
        <div style={{ display: "flex", fontSize: 138, fontWeight: 700, marginTop: 18, lineHeight: 1 }}>
          Creocasa
        </div>
        <div style={{ display: "flex", fontSize: 42, marginTop: 26, color: "#b9b6ad" }}>
          Solaro e Brianza Ovest
        </div>
        <div style={{ display: "flex", marginTop: 44, height: 6, width: 180, background: "#caa64f" }} />
      </div>
    ),
    size,
  );
}
