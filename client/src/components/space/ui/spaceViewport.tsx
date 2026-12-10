import * as React from 'react';

import ZoomControls from './zoomControls';

import { backgroundStyle } from '../utils/background';

import useMapView from '../hooks/useMapView';
import useDragGesture from '../hooks/useDragGesture';

import type { Point } from '../type';

type Props = {
  points: Point[];
  focus: Point;
  header: React.ReactNode;
  preview: React.ReactNode;
  children: React.ReactNode;
};

const SpaceViewport = ({ points, focus, header, preview, children }: Props) => {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const { view, isHome, pan, zoom, zoomStep, reset, reveal } = useMapView(
    viewportRef,
    points,
    focus,
  );
  const { dragging, handlers } = useDragGesture({ onPan: pan, onPinch: zoom });

  const smooth = dragging ? 'none' : '0.2s';

  return (
    <div className="relative min-h-0 flex-1 border-y-2 border-surface">
      <div
        ref={viewportRef}
        {...handlers}
        onFocus={reveal}
        className={`absolute inset-0 touch-none select-none overflow-clip ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{
          ...backgroundStyle(view),
          transition: `background-position ${smooth}, background-size ${smooth}`,
        }}
      >
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
            transformOrigin: '0 0',
            transition: `transform ${smooth}`,
          }}
        >
          {children}
        </div>
      </div>

      <div className="pointer-events-none absolute left-2 top-2 z-10 rounded-[20px] bg-bg/90 px-4 py-1 md:left-6 md:top-4 md:px-6 md:py-3 [&_a]:pointer-events-auto">
        {header}
      </div>

      <ZoomControls
        scale={view.scale}
        isHome={isHome}
        onZoom={zoomStep}
        onReset={reset}
      />

      <div className="absolute inset-x-3 bottom-3 z-10 md:inset-x-6 md:bottom-6">
        {preview}
      </div>
    </div>
  );
};

export default SpaceViewport;
