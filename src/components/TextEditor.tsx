'use client';

import { useEffect, useRef, useState } from 'react';
import { TextLayer } from '@/types/editor';

interface TextEditorProps {
  layer: TextLayer;
  onSave: (id: string, text: string) => void;
  onCancel: () => void;
  onUpdate: (id: string, updates: Partial<TextLayer>) => void;
  canvasScale?: number;
  canvasOffset?: { x: number; y: number };
}

export default function TextEditor({ layer, onSave, onCancel, onUpdate, canvasScale = 1, canvasOffset = { x: 0, y: 0 } }: TextEditorProps) {
  const [text, setText] = useState(layer.text);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, []);

  const handleSave = () => {
    onSave(layer.id, text);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setText(newText);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSave();
    } else if (e.key === 'Escape') {
      onCancel();
    }
  };

  const scaledX = layer.x * canvasScale + canvasOffset.x;
  const scaledY = layer.y * canvasScale + canvasOffset.y;

  const fontFamilies = [
    'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Verdana',
    'Courier New', 'Impact', 'Comic Sans MS', 'Tahoma', 'Trebuchet MS'
  ];

  const fontSizes = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72];

  return (
    <>
      <div
        className="fixed z-50 bg-white border border-gray-300 rounded-lg shadow-lg p-2"
        style={{
          left: scaledX,
          top: scaledY - 60,
          minWidth: '400px'
        }}
      >
        <div className="flex items-center space-x-3">
          <select
            value={layer.fontFamily}
            onChange={(e) => onUpdate(layer.id, { fontFamily: e.target.value })}
            className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            style={{ minWidth: '120px' }}
          >
            {fontFamilies.map(font => (
              <option key={font} value={font}>{font}</option>
            ))}
          </select>

          <select
            value={layer.fontSize}
            onChange={(e) => onUpdate(layer.id, { fontSize: parseInt(e.target.value) })}
            className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            style={{ minWidth: '70px' }}
          >
            {fontSizes.map(size => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>

          <button
            onClick={() => onUpdate(layer.id, { fontWeight: layer.fontWeight === 'bold' ? 'normal' : 'bold' })}
            className={`px-3 py-1 rounded text-sm font-bold transition-colors ${
              layer.fontWeight === 'bold' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            title="Bold"
          >
            B
          </button>

          <button
            onClick={() => onUpdate(layer.id, { fontStyle: layer.fontStyle === 'italic' ? 'normal' : 'italic' })}
            className={`px-3 py-1 rounded text-sm italic transition-colors ${
              layer.fontStyle === 'italic' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            title="Italic"
          >
            I
          </button>

          <input
            type="color"
            value={layer.color}
            onChange={(e) => onUpdate(layer.id, { color: e.target.value })}
            className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
            title="Text Color"
          />

          <div className="flex border border-gray-300 rounded overflow-hidden">
            <button
              onClick={() => onUpdate(layer.id, { textAlign: 'left' })}
              className={`px-3 py-1 text-sm transition-colors ${
                layer.textAlign === 'left' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Align Left"
            >
              Left
            </button>
            <button
              onClick={() => onUpdate(layer.id, { textAlign: 'center' })}
              className={`px-3 py-1 text-sm transition-colors ${
                layer.textAlign === 'center' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Align Center"
            >
              Center
            </button>
            <button
              onClick={() => onUpdate(layer.id, { textAlign: 'right' })}
              className={`px-3 py-1 text-sm transition-colors ${
                layer.textAlign === 'right' 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Align Right"
            >
              Right
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-600">Opacity:</span>
            <input
              type="range"
              value={layer.opacity}
              onChange={(e) => onUpdate(layer.id, { opacity: parseFloat(e.target.value) })}
              className="w-16"
              min="0"
              max="1"
              step="0.1"
              title="Opacity"
            />
            <span className="text-xs text-gray-600 w-8">{Math.round(layer.opacity * 100)}%</span>
          </div>
        </div>
      </div>

      <div
        className="fixed z-50"
        style={{
          left: scaledX,
          top: scaledY,
          minWidth: '200px',
          minHeight: '40px'
        }}
      >
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          className="w-full h-full p-2 border-2 border-blue-500 rounded resize-none focus:outline-none bg-white"
          style={{
            fontSize: '16px',
            fontFamily: 'monospace',
            fontWeight: 'normal',
            fontStyle: 'normal',
            color: '#000000',
            textAlign: 'left',
            lineHeight: 1.2,
            letterSpacing: 0,
            opacity: 1,
            minWidth: '200px',
            minHeight: '40px'
          }}
          placeholder="Enter text..."
        />
        <div className="absolute -bottom-8 left-0 right-0 flex justify-center space-x-2">
          <button
            onClick={handleSave}
            className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
          >
            Save (Ctrl+Enter)
          </button>
          <button
            onClick={onCancel}
            className="px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600"
          >
            Cancel (Esc)
          </button>
        </div>
      </div>
    </>
  );
} 