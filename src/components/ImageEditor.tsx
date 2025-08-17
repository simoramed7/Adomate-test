'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { Stage, Layer, Image, Text } from 'react-konva';
import Konva from 'konva';
import { EditorState, TextLayer } from '@/types/editor';
import TextEditor from './TextEditor';

interface ImageEditorProps {
  editorState: EditorState;
  setEditorState: (newState: EditorState) => void;
}

export default function ImageEditor({ editorState, setEditorState }: ImageEditorProps) {
  const stageRef = useRef<Konva.Stage>(null);
  const [editingLayer, setEditingLayer] = useState<TextLayer | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(null);
  const [canvasScale, setCanvasScale] = useState(1);
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });
  const [isWaitingForClick, setIsWaitingForClick] = useState(false);

  const calculateCanvasScale = useCallback(() => {
    if (!editorState.backgroundImage) return { scale: 1, offset: { x: 0, y: 0 } };
    
    const maxWidth = window.innerWidth - 100;
    const maxHeight = window.innerHeight - 200;
    
    const scaleX = maxWidth / editorState.backgroundImage.width;
    const scaleY = maxHeight / editorState.backgroundImage.height;
    const scale = Math.min(scaleX, scaleY, 1);
    
    const scaledWidth = editorState.backgroundImage.width * scale;
    const scaledHeight = editorState.backgroundImage.height * scale;
    
    const offsetX = (maxWidth - scaledWidth) / 2;
    const offsetY = (maxHeight - scaledHeight) / 2;
    
    return { scale, offset: { x: offsetX, y: offsetY } };
  }, [editorState.backgroundImage]);

  const scaledToActual = useCallback((scaledX: number, scaledY: number) => {
    return {
      x: scaledX / canvasScale,
      y: scaledY / canvasScale
    };
  }, [canvasScale]);

  const actualToScaled = useCallback((actualX: number, actualY: number) => {
    return {
      x: actualX * canvasScale,
      y: actualY * canvasScale
    };
  }, [canvasScale]);

  useEffect(() => {
    if (editorState.backgroundImage) {
      const img = new window.Image();
      img.onload = () => {
        setBackgroundImage(img);
        
        const { scale, offset } = calculateCanvasScale();
        setCanvasScale(scale);
        setCanvasOffset(offset);
      };
      img.onerror = (error) => {
        console.error('Error loading image:', error);
      };
      img.src = editorState.backgroundImage.src;
    }
  }, [editorState.backgroundImage, calculateCanvasScale]);

  useEffect(() => {
    const handleResize = () => {
      if (editorState.backgroundImage) {
        const { scale, offset } = calculateCanvasScale();
        setCanvasScale(scale);
        setCanvasOffset(offset);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [editorState.backgroundImage, calculateCanvasScale]);

  const updateTextLayer = useCallback((id: string, updates: Partial<TextLayer>) => {
    const newState: EditorState = {
      ...editorState,
      textLayers: editorState.textLayers.map(layer =>
        layer.id === id ? { ...layer, ...updates } : layer
      )
    };
    setEditorState(newState);
    
    if (editingLayer && editingLayer.id === id) {
      setEditingLayer({ ...editingLayer, ...updates });
    }
  }, [editorState, setEditorState, editingLayer]);

  const handleTextDragEnd = (id: string, scaledX: number, scaledY: number) => {
    const actualCoords = scaledToActual(scaledX, scaledY);
    updateTextLayer(id, { x: actualCoords.x, y: actualCoords.y });
  };

  const handleTextDblClick = (layer: TextLayer) => {
    setEditingLayer(layer);
  };

  const handleCanvasClick = () => {
    if (!isWaitingForClick || !editorState.backgroundImage) return;
    
    const stage = stageRef.current;
    if (!stage) return;
    
    const pointerPos = stage.getPointerPosition();
    if (!pointerPos) return;
    
    const actualX = pointerPos.x / canvasScale;
    const actualY = pointerPos.y / canvasScale;
    
    const newLayer: TextLayer = {
      id: `text-${Date.now()}`,
      text: 'Click to edit',
      x: actualX,
      y: actualY,
      rotation: 0,
      fontSize: 24,
      fontFamily: 'Arial',
      fontWeight: 'normal',
      fontStyle: 'normal',
      color: '#000000',
      opacity: 1,
      textAlign: 'center',
      lineHeight: 1.2,
      letterSpacing: 0
    };

    const newState: EditorState = {
      ...editorState,
      textLayers: [...editorState.textLayers, newLayer]
    };
    setEditorState(newState);
    
    setIsWaitingForClick(false);
    setEditingLayer(newLayer);
  };

  const handleTextEdit = (id: string, newText: string) => {
    updateTextLayer(id, { text: newText });
    setEditingLayer(null);
  };

  const handleTextEditCancel = () => {
    setEditingLayer(null);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!editingLayer) return;
    
    const nudgeAmount = e.shiftKey ? 10 : 1;
    let newX = editingLayer.x;
    let newY = editingLayer.y;
    
    switch (e.key) {
      case 'ArrowLeft':
        newX -= nudgeAmount;
        break;
      case 'ArrowRight':
        newX += nudgeAmount;
        break;
      case 'ArrowUp':
        newY -= nudgeAmount;
        break;
      case 'ArrowDown':
        newY += nudgeAmount;
        break;
      default:
        return;
    }
    
    e.preventDefault();
    updateTextLayer(editingLayer.id, { x: newX, y: newY });
  }, [editingLayer, updateTextLayer]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const exportToPNG = () => {
    if (!stageRef.current) return;

    const dataURL = stageRef.current.toDataURL({
      pixelRatio: 1,
      mimeType: 'image/png'
    });

    const link = document.createElement('a');
    link.download = 'adomate-composition.png';
    link.href = dataURL;
    link.click();
  };

  useEffect(() => {
    (window as Window & { exportToPNG?: () => void }).exportToPNG = exportToPNG;
    return () => {
      delete (window as Window & { exportToPNG?: () => void }).exportToPNG;
    };
  }, []);

  if (!editorState.backgroundImage || !backgroundImage) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading image...</p>
        <p className="text-sm text-gray-500 mt-2">
          Background image: {editorState.backgroundImage ? 'Present' : 'Missing'} | 
          Image loaded: {backgroundImage ? 'Yes' : 'No'}
        </p>
      </div>
    );
  }

  const scaledWidth = editorState.backgroundImage.width * canvasScale;
  const scaledHeight = editorState.backgroundImage.height * canvasScale;

  return (
    <div className="flex-1">
      <div className="bg-white rounded-lg shadow-lg p-4">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              Scale: {Math.round(canvasScale * 100)}% | 
              Size: {Math.round(scaledWidth)} × {Math.round(scaledHeight)}
            </div>
            <button
              onClick={() => setIsWaitingForClick(true)}
              className={`px-4 py-2 rounded transition-colors ${
                isWaitingForClick 
                  ? 'bg-yellow-500 text-white hover:bg-yellow-600' 
                  : 'bg-green-500 text-white hover:bg-green-600'
              }`}
            >
              {isWaitingForClick ? 'Click on image to place text' : 'Add Text'}
            </button>
            
            {isWaitingForClick && (
              <button
                onClick={() => setIsWaitingForClick(false)}
                className="px-3 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors ml-2"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
        
        {isWaitingForClick && (
          <div className="text-center py-4 bg-yellow-100 border border-yellow-300 rounded-lg mb-4">
            <p className="text-yellow-800 font-medium">
              Click anywhere on the image to place your text
            </p>
            <p className="text-yellow-600 text-sm mt-1">
              The text will appear exactly where you click
            </p>
          </div>
        )}
        
        <div className="relative overflow-auto flex justify-center" style={{ maxHeight: '70vh' }}>
          <div 
            className="mx-auto"
            style={{
              width: scaledWidth,
              height: scaledHeight,
            }}
          >
            <Stage
              ref={stageRef}
              width={scaledWidth}
              height={scaledHeight}
              scaleX={canvasScale}
              scaleY={canvasScale}
              className="border border-gray-300"
              onClick={handleCanvasClick}
            >
              <Layer>
                <Image
                  image={backgroundImage}
                  width={editorState.backgroundImage.width}
                  height={editorState.backgroundImage.height}
                  alt="Background image"
                />
              </Layer>
              
              <Layer>
                {editorState.textLayers.map((layer) => {
                  const scaledCoords = actualToScaled(layer.x, layer.y);
                  return (
                    <Text
                      key={layer.id}
                      id={layer.id}
                      text={layer.text}
                      x={scaledCoords.x}
                      y={scaledCoords.y}
                      rotation={layer.rotation}
                      fontSize={layer.fontSize}
                      fontFamily={layer.fontFamily}
                      fontStyle={layer.fontStyle}
                      fontWeight={layer.fontWeight}
                      fill={layer.color}
                      opacity={layer.opacity}
                      align={layer.textAlign}
                      lineHeight={layer.lineHeight}
                      letterSpacing={layer.letterSpacing}
                      draggable
                      onDragEnd={(e) => handleTextDragEnd(layer.id, e.target.x(), e.target.y())}
                      onDblClick={() => handleTextDblClick(layer)}
                      onDblTap={() => handleTextDblClick(layer)}
                    />
                  );
                })}
              </Layer>
            </Stage>
          </div>
          
          {editingLayer && (
            <TextEditor
              layer={editingLayer}
              onSave={handleTextEdit}
              onCancel={handleTextEditCancel}
              onUpdate={updateTextLayer}
              canvasScale={canvasScale}
              canvasOffset={canvasOffset}
            />
          )}
        </div>
        
        <div className="mt-4 text-sm text-gray-600 text-center">
          <p><strong>Pro Tips:</strong></p>
          <p>• Click &quot;Add Text&quot; then click on image to place text exactly where you want</p>
          <p>• Double-click existing text to edit content</p>
          <p>• Drag text to move it around</p>
          <p>• Ctrl+Enter to save, Esc to cancel editing</p>
          <p>• Canvas automatically scales to fit your screen</p>
        </div>
      </div>
    </div>
  );
} 