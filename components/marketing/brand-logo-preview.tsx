"use client";

import Image from "next/image";
import { useState } from "react";

const brandPreviews = [
  { name: "Digital360", src: "/brand/digital-360-logo.jpg", width: 48, height: 48 },
  { name: "BrunerDigital", src: "/brand/brunerdigital-logo.png", width: 166, height: 26 },
] as const;

export function BrandLogoPreview() {
  const [previewIndex, setPreviewIndex] = useState(0);
  const logo = brandPreviews[previewIndex];

  return (
    <div>
      <div className="text-xs text-muted-foreground">Logo preview</div>
      <div className="glass-inset mt-2 grid min-h-24 place-items-center p-inset" aria-live="polite" aria-atomic="true">
        <Image key={logo.name} src={logo.src} alt={logo.name} width={logo.width} height={logo.height} className="d360-logo-swap max-w-full rounded-md object-contain" />
      </div>
      <button type="button" onClick={() => setPreviewIndex((current) => (current + 1) % brandPreviews.length)} className="d360-nav-pill mt-2 min-h-11 rounded-full px-3 text-xs font-semibold text-sky-200">
        Next logo
      </button>
    </div>
  );
}
