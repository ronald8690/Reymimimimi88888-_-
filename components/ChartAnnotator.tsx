import React, { useEffect, useRef, useState } from 'react';
import { AnalysisResult, Coordinates } from '../types';

interface ChartAnnotatorProps {
  imageSrc: string;
  analysis: AnalysisResult | null;
}

const ChartAnnotator: React.FC<ChartAnnotatorProps> = ({ imageSrc, analysis }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      imgRef.current = img;
      setImageLoaded(true);
      draw();
    };
  }, [imageSrc]);

  useEffect(() => {
    if (imageLoaded && analysis) {
      draw();
    }
  }, [analysis, imageLoaded]);

  const draw = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions to match natural image size for precision
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    // Draw Image
    ctx.drawImage(img, 0, 0);

    // Dynamic Scaling Factor based on image width
    // Base reference width is 1000px. 
    // If image is 2000px, scale is 2. If image is 500px, scale is 0.5.
    const scale = Math.max(0.5, canvas.width / 1000); 

    const fontSize = Math.floor(20 * scale);
    const lineWidth = Math.max(2, 4 * scale);
    const padding = 10 * scale;
    const labelOffset = 30 * scale;

    if (analysis && analysis.visualAnalysis && !analysis.rejectionReason) {
      const { marketStructureCoords, entryZoneCoords, keyLevelCoords } = analysis.visualAnalysis;

      // Helper to draw box
      const drawBox = (coords: Coordinates | undefined, color: string, label: string) => {
        if (!coords) return;
        const x = (coords.x1 / 100) * canvas.width;
        const y = (coords.y1 / 100) * canvas.height;
        const w = ((coords.x2 - coords.x1) / 100) * canvas.width;
        const h = ((coords.y2 - coords.y1) / 100) * canvas.height;

        // Shadow/Glow effect for elegance
        ctx.shadowColor = color;
        ctx.shadowBlur = 10 * scale;

        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.strokeRect(x, y, w, h);

        // Reset shadow for text
        ctx.shadowBlur = 0;

        // Label background
        ctx.font = `bold ${fontSize}px "JetBrains Mono"`;
        const textMetrics = ctx.measureText(label);
        const textWidth = textMetrics.width;
        const textHeight = fontSize * 1.2;

        ctx.fillStyle = color;
        // Draw label background above the box
        ctx.fillRect(x, y - textHeight - (padding/2), textWidth + (padding * 2), textHeight + (padding/2));
        
        // Label Text
        ctx.fillStyle = '#000000'; // Black text on colored background for contrast
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x + padding, y - (textHeight/2) - (padding/4));
      };

      // Mapped to new strategy fields
      drawBox(marketStructureCoords, '#ef4444', 'STRUCTURE'); // Red
      drawBox(entryZoneCoords, '#3b82f6', 'ENTRY ZONE'); // Blue
      drawBox(keyLevelCoords, '#22c55e', 'TARGET / LIQ'); // Green
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl bg-slate-900 flex items-center justify-center">
      <canvas 
        ref={canvasRef} 
        className="max-w-full max-h-full object-contain shadow-2xl"
      />
      {!imageLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900 text-slate-500 animate-pulse">
          Loading Visual Data...
        </div>
      )}
    </div>
  );
};

export default ChartAnnotator;