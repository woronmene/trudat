'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { FiX, FiCamera } from 'react-icons/fi';

interface QRScannerProps {
  onClose: () => void;
}

export default function QRScanner({ onClose }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const router = useRouter();

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        setError(null);
        setIsScanning(true);
        
        // Request camera access
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        
        // Initialize QR code scanning
        // This is a placeholder for the actual QR code scanning logic
        // In a real implementation, you would use a library like jsQR or ZXing
        // to detect and decode QR codes from the video stream
        
        // For demonstration purposes, we'll simulate a successful scan after 3 seconds
        setTimeout(() => {
          // Simulate finding a QR code with a poll number
          const mockPollNumber = '12345';
          handleQRCodeDetected(mockPollNumber);
        }, 3000);
        
      } catch (err) {
        console.error('Error accessing camera:', err);
        setError('Could not access camera. Please make sure you have granted camera permissions.');
        setIsScanning(false);
      }
    };

    startCamera();

    // Cleanup function
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleQRCodeDetected = (pollNumber: string) => {
    // Stop scanning
    setIsScanning(false);
    
    // Navigate to the poll page
    router.push(`/polls/${pollNumber}`);
    
    // Close the scanner modal
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black">
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center bg-black/50 text-white">
        <h2 className="text-lg font-medium">Scan QR Code</h2>
        <button 
          onClick={onClose}
          className="p-2 rounded-full bg-black/30 hover:bg-black/50"
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>
      
      <div className="h-full flex flex-col items-center justify-center">
        {error ? (
          <div className="text-center p-6">
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white text-black rounded-md"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="relative w-full max-w-md aspect-square">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              
              {/* Scanner overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-64 h-64 border-2 border-white rounded-lg relative">
                  <div className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-white"></div>
                  <div className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2 border-white"></div>
                  <div className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2 border-white"></div>
                  <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-white"></div>
                </div>
              </div>
            </div>
            
            <p className="text-white mt-6 text-center px-4">
              Position the QR code within the frame to scan
            </p>
          </>
        )}
      </div>
    </div>
  );
} 