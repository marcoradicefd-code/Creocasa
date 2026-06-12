"use client";

import { useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { Expand, Images } from "lucide-react";
import "yet-another-react-lightbox/styles.css";

const Lightbox = dynamic(() => import("yet-another-react-lightbox"), { ssr: false });

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(-1);
  const slides = images.map((src) => ({ src }));
  const [cover, ...rest] = images;

  return (
    <>
      <div className="grid gap-3 lg:grid-cols-[2fr_1fr]">
        <button
          type="button"
          onClick={() => setIndex(0)}
          className="group relative aspect-[4/3] overflow-hidden rounded-2xl border hairline lg:aspect-auto lg:min-h-[480px]"
          aria-label="Apri la galleria fotografica"
        >
          <Image
            src={cover}
            alt={title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
          <span className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-ink/65 px-4 py-2 text-xs font-medium text-paper backdrop-blur-sm">
            <Images className="h-4 w-4" aria-hidden />
            {images.length} foto
          </span>
        </button>

        <div className="hidden grid-rows-2 gap-3 lg:grid">
          {rest.slice(0, 2).map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i + 1)}
              className="group relative overflow-hidden rounded-2xl border hairline"
              aria-label={`Apri la foto ${i + 2}`}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="33vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              {i === 1 && images.length > 3 ? (
                <span className="absolute inset-0 flex items-center justify-center gap-2 bg-ink/55 text-sm font-medium text-paper">
                  <Expand className="h-4 w-4" aria-hidden />+{images.length - 3} foto
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={slides}
        controller={{ closeOnBackdropClick: true }}
      />
    </>
  );
}
