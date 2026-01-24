"use client";

import { useEffect, useRef, useState } from "react";

const SKETCHES = [
  { name: "Beagle", src: "/images/sketches/Beagle Illo 2.avif" },
  { name: "Belgian Laekenois", src: "/images/sketches/Belgian Laekenois Illustration.avif" },
  { name: "Chihuahua", src: "/images/sketches/Chihuahua Illo 2.avif" },
  { name: "Great Pyrenees", src: "/images/sketches/Great Pyrenees Illo 2.avif" },
];

// ============================================================================
// Flood-fill based background removal
// Starts from edges and fills connected white regions
// ============================================================================
function FloodFillSketch({ 
  src, 
  alt, 
  threshold = 240,
  edgeTolerance = 30,
}: { 
  src: string; 
  alt: string; 
  threshold?: number;
  edgeTolerance?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      setLoaded(true);
    };
    img.src = src;
  }, [src]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !loaded) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const width = img.width;
    const height = img.height;
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    
    // Track which pixels are background (to be made transparent)
    const isBackground = new Uint8Array(width * height);
    
    // Check if a pixel is "white enough" to be considered background
    const isWhite = (idx: number) => {
      const r = data[idx * 4];
      const g = data[idx * 4 + 1];
      const b = data[idx * 4 + 2];
      return r > threshold && g > threshold && b > threshold;
    };
    
    // Check if two pixels are similar enough to be connected
    const isSimilar = (idx1: number, idx2: number) => {
      const r1 = data[idx1 * 4], g1 = data[idx1 * 4 + 1], b1 = data[idx1 * 4 + 2];
      const r2 = data[idx2 * 4], g2 = data[idx2 * 4 + 1], b2 = data[idx2 * 4 + 2];
      return Math.abs(r1 - r2) < edgeTolerance && 
             Math.abs(g1 - g2) < edgeTolerance && 
             Math.abs(b1 - b2) < edgeTolerance;
    };
    
    // BFS flood fill from edge pixels
    const queue: number[] = [];
    
    // Add all edge pixels that are white
    for (let x = 0; x < width; x++) {
      const topIdx = x;
      const bottomIdx = (height - 1) * width + x;
      if (isWhite(topIdx)) { queue.push(topIdx); isBackground[topIdx] = 1; }
      if (isWhite(bottomIdx)) { queue.push(bottomIdx); isBackground[bottomIdx] = 1; }
    }
    for (let y = 0; y < height; y++) {
      const leftIdx = y * width;
      const rightIdx = y * width + (width - 1);
      if (isWhite(leftIdx) && !isBackground[leftIdx]) { queue.push(leftIdx); isBackground[leftIdx] = 1; }
      if (isWhite(rightIdx) && !isBackground[rightIdx]) { queue.push(rightIdx); isBackground[rightIdx] = 1; }
    }
    
    // Process queue
    while (queue.length > 0) {
      const idx = queue.shift()!;
      const x = idx % width;
      const y = Math.floor(idx / width);
      
      // Check 4 neighbors
      const neighbors = [
        y > 0 ? idx - width : -1,           // top
        y < height - 1 ? idx + width : -1,  // bottom
        x > 0 ? idx - 1 : -1,               // left
        x < width - 1 ? idx + 1 : -1,       // right
      ];
      
      for (const nIdx of neighbors) {
        if (nIdx >= 0 && !isBackground[nIdx] && isWhite(nIdx) && isSimilar(idx, nIdx)) {
          isBackground[nIdx] = 1;
          queue.push(nIdx);
        }
      }
    }
    
    // Apply transparency to background pixels
    for (let i = 0; i < isBackground.length; i++) {
      if (isBackground[i]) {
        data[i * 4 + 3] = 0;
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }, [threshold, edgeTolerance, loaded]);

  return (
    <canvas
      ref={canvasRef}
      className={`max-w-full max-h-full ${loaded ? "opacity-100" : "opacity-0"} transition-opacity`}
      aria-label={alt}
    />
  );
}

// ============================================================================
// Simple threshold-based removal (original approach)
// ============================================================================
function ThresholdSketch({ 
  src, 
  alt, 
  threshold = 240,
}: { 
  src: string; 
  alt: string; 
  threshold?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      setLoaded(true);
    };
    img.src = src;
  }, [src]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !loaded) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      if (r > threshold && g > threshold && b > threshold) {
        data[i + 3] = 0;
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }, [threshold, loaded]);

  return (
    <canvas
      ref={canvasRef}
      className={`max-w-full max-h-full ${loaded ? "opacity-100" : "opacity-0"} transition-opacity`}
      aria-label={alt}
    />
  );
}

// ============================================================================
// Main Page
// ============================================================================
export default function TestSketchesPage() {
  const [threshold, setThreshold] = useState(245);
  const [edgeTolerance, setEdgeTolerance] = useState(15);

  return (
    <div className="min-h-screen">
      {/* Blueprint background */}
      <div className="fixed inset-0 blueprint-zone-gradient" />
      <div 
        className="fixed inset-0 blueprint-grid pointer-events-none"
        style={{
          maskImage: "linear-gradient(180deg, transparent 0%, black 10%, black 90%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 10%, black 90%, transparent 100%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 p-8 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">Sketch Background Removal</h1>
        <p className="text-white/60 mb-8">Comparing threshold vs flood-fill approaches</p>

        {/* Controls */}
        <div className="mb-8 p-6 rounded-xl bg-black/30 border border-white/10 space-y-6">
          {/* Threshold Control */}
          <div className="flex items-center gap-6">
            <label className="text-white/80 text-sm font-medium w-40">
              White Threshold:
            </label>
            <input
              type="range"
              min={200}
              max={255}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <span className="text-cyan-400 font-mono text-lg w-12 text-right">{threshold}</span>
          </div>
          <p className="text-white/40 text-xs ml-40 -mt-4">
            Pixels brighter than this are candidates for removal
          </p>

          {/* Edge Tolerance Control */}
          <div className="flex items-center gap-6">
            <label className="text-white/80 text-sm font-medium w-40">
              Edge Tolerance:
            </label>
            <input
              type="range"
              min={5}
              max={50}
              value={edgeTolerance}
              onChange={(e) => setEdgeTolerance(Number(e.target.value))}
              className="flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-purple-400"
            />
            <span className="text-purple-400 font-mono text-lg w-12 text-right">{edgeTolerance}</span>
          </div>
          <p className="text-white/40 text-xs ml-40 -mt-4">
            How similar adjacent pixels must be to continue flood-fill (lower = stops at more edges)
          </p>
        </div>

        {/* Comparison Grid */}
        <div className="grid gap-6">
          {/* Header */}
          <div className="grid grid-cols-[140px_1fr_1fr_1fr] gap-4 items-center">
            <div className="text-white/50 text-sm font-medium">Breed</div>
            <div className="text-white/80 text-sm font-medium text-center">Original</div>
            <div className="text-white/80 text-sm font-medium text-center">
              <span className="text-red-400">Threshold Only</span>
              <br />
              <span className="text-white/50 text-xs">(removes interior whites)</span>
            </div>
            <div className="text-white/80 text-sm font-medium text-center">
              <span className="text-green-400">Flood Fill from Edges</span>
              <br />
              <span className="text-white/50 text-xs">(preserves interior whites)</span>
            </div>
          </div>

          {/* Image Rows */}
          {SKETCHES.map((sketch) => (
            <div 
              key={sketch.name}
              className="grid grid-cols-[140px_1fr_1fr_1fr] gap-4 items-center"
            >
              {/* Breed name */}
              <div className="text-white font-medium text-sm">{sketch.name}</div>

              {/* Original */}
              <div className="flex items-center justify-center h-48 rounded-xl border border-white/10 overflow-hidden bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sketch.src}
                  alt={sketch.name}
                  className="max-w-full max-h-full object-contain"
                />
              </div>

              {/* Threshold-based (bad for white dogs) */}
              <div className="flex items-center justify-center h-48 rounded-xl border border-red-500/20 overflow-hidden p-2">
                <ThresholdSketch
                  src={sketch.src}
                  alt={sketch.name}
                  threshold={threshold}
                />
              </div>

              {/* Flood-fill based (preserves interior) */}
              <div className="flex items-center justify-center h-48 rounded-xl border border-green-500/20 overflow-hidden p-2">
                <FloodFillSketch
                  src={sketch.src}
                  alt={sketch.name}
                  threshold={threshold}
                  edgeTolerance={edgeTolerance}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Explanation */}
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/20">
            <h3 className="text-red-400 font-semibold mb-3">Threshold Only (Column 2)</h3>
            <ul className="text-white/60 text-sm space-y-1">
              <li>• Makes ALL white pixels transparent</li>
              <li>• ❌ Removes white fur on dogs</li>
              <li>• ❌ Creates holes in light-colored areas</li>
              <li>• Only works for dark subjects</li>
            </ul>
          </div>
          
          <div className="p-6 rounded-xl bg-green-500/10 border border-green-500/20">
            <h3 className="text-green-400 font-semibold mb-3">Flood Fill from Edges (Column 3)</h3>
            <ul className="text-white/60 text-sm space-y-1">
              <li>• Starts from image edges (known background)</li>
              <li>• Spreads inward through connected white regions</li>
              <li>• ✓ Preserves white fur inside the dog outline</li>
              <li>• ✓ Stops at edges/contrast boundaries</li>
            </ul>
          </div>
        </div>

        {/* Python recommendation */}
        <div className="mt-8 p-6 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
          <h3 className="text-cyan-300 font-semibold mb-3">Best Option: Python rembg (AI-powered)</h3>
          <p className="text-white/60 text-sm mb-4">
            For production, use Python&apos;s rembg library which uses AI segmentation:
          </p>
          <pre className="bg-black/40 p-4 rounded-lg text-sm text-white/80 overflow-x-auto">
{`pip install rembg

# Single image
rembg i input.avif output.png

# Batch process folder
rembg p ./sketches/ ./output/`}
          </pre>
          <p className="text-white/50 text-xs mt-3">
            This properly segments the dog from background regardless of color.
          </p>
        </div>
      </div>
    </div>
  );
}
