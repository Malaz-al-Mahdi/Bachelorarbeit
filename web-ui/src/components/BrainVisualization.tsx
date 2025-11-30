// @author Malaz al Mahdi

import React, { useState, useRef, useEffect } from 'react';

interface LesionData {
  x: number;
  y: number;
  radius: number;
  confidence: number;
  type: 'ischemic' | 'hemorrhagic' | 'other';
  description: string;
}

interface BrainVisualizationProps {
  imageUrl: string;
  fileName: string;
  lesions?: LesionData[];
  diagnosis?: string;
  severity?: string;
  onLesionClick?: (lesion: LesionData) => void;
}

export default function BrainVisualization({ 
  imageUrl, 
  fileName, 
  lesions = [], 
  diagnosis,
  severity,
  onLesionClick 
}: BrainVisualizationProps) {
  const [showMarkers, setShowMarkers] = useState(true);

  const getLesionColor = (type: string) => {
    switch (type) {
      case 'ischemic': return '#ff4444';
      case 'hemorrhagic': return '#ff8800';
      default: return '#4444ff';
    }
  };

  const getLesionDescription = (type: string) => {
    switch (type) {
      case 'ischemic': return 'Ischemic Lesion';
      case 'hemorrhagic': return 'Hemorrhagic Lesion';
      default: return 'Pathological Change';
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="flex space-x-4">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={showMarkers}
            onChange={(e) => setShowMarkers(e.target.checked)}
            className="rounded"
          />
          <span className="text-sm">Show lesions</span>
        </label>
      </div>

      <div className="relative inline-block">
        <img 
          src={imageUrl} 
          alt="Brain MRI" 
          className="border border-gray-300 max-w-96 max-h-96"
        />
        
        {showMarkers && lesions.length > 0 && (
          <div className="absolute inset-0">
            {lesions.map((lesion, index) => (
              <div
                key={index}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                style={{
                  left: `${lesion.x}%`,
                  top: `${lesion.y}%`,
                }}
                onClick={() => onLesionClick?.(lesion)}
                title={`${getLesionDescription(lesion.type)} - ${(lesion.confidence * 100).toFixed(1)}%`}
              >
                <div
                  className="rounded-full border-3 border-white shadow-lg"
                  style={{ 
                    width: `${lesion.radius * 2}px`,
                    height: `${lesion.radius * 2}px`,
                    backgroundColor: getLesionColor(lesion.type) + '30', // 30 = 18% opacity
                    borderColor: getLesionColor(lesion.type),
                    minWidth: '60px',
                    minHeight: '60px',
                    boxShadow: `0 0 10px ${getLesionColor(lesion.type)}80`
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="italic text-sm text-gray-600 text-center max-w-96">
        {fileName}
      </p>
      {lesions.length > 0 && (
        <div className="w-full max-w-96 bg-gray-50 p-3 rounded">
          <h4 className="font-semibold text-sm mb-2">Detected Lesions:</h4>
          <div className="space-y-1">
            {lesions.map((lesion, index) => (
              <div key={index} className="flex items-center space-x-2 text-xs">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: getLesionColor(lesion.type) }}
                />
                <span>
                  {getLesionDescription(lesion.type)}
                  ({(lesion.confidence * 100).toFixed(1)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
