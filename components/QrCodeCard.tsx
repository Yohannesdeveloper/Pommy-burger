"use client";

import { QRCodeSVG } from "qrcode.react";

type QrCodeCardProps = {
  url: string;
  label?: string;
};

export default function QrCodeCard({
  url,
  label = "Open Pomi on your phone",
}: QrCodeCardProps) {
  const displayHost = url.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="qr-card"
      aria-label={`Scan QR code or click to open ${url}`}
    >
      <div className="qr-code-frame" aria-hidden="true">
        <QRCodeSVG
          value={url}
          size={88}
          bgColor="#ffffff"
          fgColor="#111214"
          level="M"
        />
      </div>
      <div className="qr-card-copy">
        <span className="qr-card-kicker">SCAN OR TAP</span>
        <strong>{label}</strong>
        <span className="qr-card-url">{displayHost} ↗</span>
      </div>
    </a>
  );
}
