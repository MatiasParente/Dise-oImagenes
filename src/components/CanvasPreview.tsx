import { useEffect, useRef, useState } from 'react';
import { preloadRecipeImages, renderDesignToCanvas } from '../lib/renderer';
import { ClientProfile, DesignRecipe } from '../types/studio';

interface CanvasPreviewProps {
  recipe: DesignRecipe;
  sourceImage?: HTMLImageElement | null;
  logoImage?: HTMLImageElement | null;
  client?: ClientProfile;
  scale?: number;
  className?: string;
}

export function CanvasPreview({
  recipe,
  sourceImage,
  logoImage,
  client,
  scale = 0.2,
  className = '',
}: CanvasPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    preloadRecipeImages(recipe).then(() => {
      if (alive) setTick((t) => t + 1);
    });
    return () => {
      alive = false;
    };
  }, [recipe.elements, recipe.maskGroups]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderDesignToCanvas(canvas, recipe, {
      scale,
      sourceImage,
      logoImage,
      client,
    });
  }, [recipe, sourceImage, logoImage, client, scale, tick]);

  return (
    <canvas
      ref={canvasRef}
      className={`block max-h-full max-w-full rounded-lg shadow-sm ${className}`}
    />
  );
}
