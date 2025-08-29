
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import saveAs from 'file-saver';
import { DownloadFormat } from '../types';

interface RadioPillProps {
  value: DownloadFormat;
  label: string;
  checked: boolean;
  onChange: (value: DownloadFormat) => void;
}

const RadioPill: React.FC<RadioPillProps> = ({ value, label, checked, onChange }) => {
  return (
    <label className="relative cursor-pointer">
      <input
        type="radio"
        name="format"
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="sr-only"
        aria-label={`Select ${label} format`}
      />
      <span
        className={`block text-center px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 transform active:scale-95 ${
          checked
            ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
            : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
        }`}
      >
        {label}
      </span>
    </label>
  );
};


const QrCodeGenerator: React.FC = () => {
  const [text, setText] = useState<string>('https://gemini.google.com/');
  const [color, setColor] = useState<string>('#ffffff');
  const [format, setFormat] = useState<DownloadFormat>(DownloadFormat.PNG);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const qrRef = useRef<SVGSVGElement>(null);

  const QR_CODE_SIZE = 256;
  const filterId = 'round-corners-filter';

  useEffect(() => {
    if (!qrRef.current) return;
    
    const svg = qrRef.current;
    
    // Remove existing filter if it's there
    const existingDefs = svg.querySelector('defs');
    if (existingDefs) {
      existingDefs.remove();
    }

    // Create SVG filter for rounded corners
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const filter = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    filter.setAttribute('id', filterId);
    
    const feGaussianBlur = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
    feGaussianBlur.setAttribute('in', 'SourceGraphic');
    feGaussianBlur.setAttribute('stdDeviation', '1');
    feGaussianBlur.setAttribute('result', 'blur');
    
    const feColorMatrix = document.createElementNS('http://www.w3.org/2000/svg', 'feColorMatrix');
    feColorMatrix.setAttribute('in', 'blur');
    feColorMatrix.setAttribute('mode', 'matrix');
    feColorMatrix.setAttribute('values', '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7');
    feColorMatrix.setAttribute('result', 'goo');

    const feComposite = document.createElementNS('http://www.w3.org/2000/svg', 'feComposite');
    feComposite.setAttribute('in', 'SourceGraphic');
    feComposite.setAttribute('in2', 'goo');
    feComposite.setAttribute('operator', 'atop');

    filter.appendChild(feGaussianBlur);
    filter.appendChild(feColorMatrix);
    filter.appendChild(feComposite);
    defs.appendChild(filter);
    
    svg.prepend(defs);
    
    // Apply filter to the QR code path
    const path = svg.querySelector('path');
    if (path) {
      path.setAttribute('filter', `url(#${filterId})`);
    }

  }, [text, color]);


  const handleDownload = useCallback(async () => {
    if (!qrRef.current || isDownloading) return;
    setIsDownloading(true);

    try {
      const svgElement = qrRef.current;
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svgElement);

      if (format === DownloadFormat.SVG) {
        const blob = new Blob([svgString], { type: 'image/svg+xml' });
        saveAs(blob, 'qrcode.svg');
      } else {
        const canvas = document.createElement('canvas');
        canvas.width = QR_CODE_SIZE * 2;
        canvas.height = QR_CODE_SIZE * 2;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const img = new Image();
        const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        img.onload = () => {
          if (format === DownloadFormat.JPG) {
            ctx.fillStyle = '#000000'; // Black background for JPG
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          const mimeType = format === DownloadFormat.PNG ? 'image/png' : 'image/jpeg';
          const quality = format === DownloadFormat.JPG ? 0.95 : 1.0;
          
          canvas.toBlob((blob) => {
            if (blob) {
              saveAs(blob, `qrcode.${format}`);
            }
            URL.revokeObjectURL(url);
          }, mimeType, quality);
        };
        img.onerror = () => {
            console.error("Failed to load SVG image for conversion.");
            URL.revokeObjectURL(url);
        }
        img.src = url;
      }
    } catch (error) {
      console.error('Download failed:', error);
      alert('An error occurred while preparing the download.');
    } finally {
      setTimeout(() => setIsDownloading(false), 500);
    }
  }, [format, isDownloading]);

  return (
    <div className="w-full max-w-md bg-slate-800/50 dark:bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl p-6 sm:p-8 transition-all duration-300">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
          QR Code Generator
        </h1>
        <p className="text-slate-400 mt-2">Instantly create and customize your QR code.</p>
      </div>

      <div className="mb-6">
        <label htmlFor="text-input" className="sr-only">
          Enter URL or Text
        </label>
        <input
          id="text-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g., https://example.com"
          className="w-full px-4 py-3 border border-slate-600 rounded-lg bg-slate-800/50 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-300 shadow-inner"
        />
      </div>
      
      <div className="flex items-center justify-center p-4 bg-gradient-to-br from-slate-700 to-slate-800 rounded-lg mb-6 shadow-inner">
        <div className="bg-black p-4 rounded-lg">
            <QRCodeSVG
                ref={qrRef}
                value={text || ' '}
                size={QR_CODE_SIZE}
                fgColor={color}
                bgColor="#000000" // Black background for better contrast with white QR
                includeMargin={true}
                level="H"
            />
        </div>
      </div>
      
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <label htmlFor="color-picker" className="text-sm font-medium text-slate-300">
            QR Code Color
          </label>
          <div className="relative w-10 h-10 rounded-full border-2 border-slate-600 shadow-lg" style={{ backgroundColor: color }}>
            <input
              id="color-picker"
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              aria-label="Choose QR code color"
            />
          </div>
        </div>
        
        <div>
          <span className="block text-sm font-medium text-slate-300 mb-3 text-center">Download Format</span>
          <div className="flex items-center justify-center space-x-2">
            <RadioPill value={DownloadFormat.PNG} label="PNG" checked={format === DownloadFormat.PNG} onChange={setFormat} />
            <RadioPill value={DownloadFormat.JPG} label="JPG" checked={format === DownloadFormat.JPG} onChange={setFormat} />
            <RadioPill value={DownloadFormat.SVG} label="SVG" checked={format === DownloadFormat.SVG} onChange={setFormat} />
          </div>
        </div>

        <button
          onClick={handleDownload}
          disabled={!text || isDownloading}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-700 text-white font-bold py-3 px-4 rounded-lg hover:from-blue-700 hover:to-purple-800 focus:outline-none focus:ring-4 focus:ring-purple-400/50 disabled:from-slate-600 disabled:to-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg"
          aria-live="polite"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 9.707a1 1 0 011.414 0L9 11.086V3a1 1 0 112 0v8.086l1.293-1.379a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
          <span>{isDownloading ? `Downloading...` : 'Download QR Code'}</span>
        </button>
      </div>
    </div>
  );
};

export default QrCodeGenerator;
