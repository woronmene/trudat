import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface QRCodeProps {
  pollNumber: string;
}

export function QRCodeComponent({ pollNumber }: QRCodeProps) {
  const qrValue = `trudat://poll/${pollNumber}`;

  return (
    <div className="flex flex-col items-center">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Vote on Mobile</h3>
      <p className="text-gray-600 text-sm text-center mb-4 max-w-[250px]">
        Scan this QR code with your mobile device to vote on this poll using the TruDat app.
      </p>
      <div className="flex justify-center">
        <QRCodeSVG
          value={qrValue}
          size={200}
          level="H"
          includeMargin
          className="rounded-lg"
        />
      </div>
    </div>
  );
} 