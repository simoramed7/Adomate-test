'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const ImageUpload = dynamic(() => import('@/components/ImageUpload'), { ssr: false });
const ImageEditor = dynamic(() => import('@/components/ImageEditor'), { ssr: false });

import { useUndoRedo } from '@/hooks/useUndoRedo';
import { useGoogleFonts } from '@/hooks/useGoogleFonts';
import { EditorState } from '@/types/editor';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const { fonts, error: fontsError } = useGoogleFonts();

  const initialEditorState: EditorState = {
    backgroundImage: null,
    textLayers: [],
    availableFonts: fonts || []
  };

  const {
    currentState: editorState,
    saveState,
    undo,
    redo,
    canUndo,
    canRedo,
    undoCount,
    redoCount
  } = useUndoRedo(initialEditorState);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && fonts.length > 0 && editorState.availableFonts.length === 0) {
      const newState = { ...editorState, availableFonts: fonts };
      saveState(newState);
    }
  }, [mounted, fonts, editorState, saveState]);

  const handleImageUpload = (imageFile: File) => {
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      const result = e.target?.result;
      if (typeof result !== 'string') return;
      
      const img = new Image();
      img.onload = () => {
        const newState: EditorState = {
          ...editorState,
          backgroundImage: {
            src: result,
            width: img.width,
            height: img.height,
            file: imageFile
          },
          textLayers: [],
          availableFonts: fonts
        };
        saveState(newState);
      };
      img.onerror = (error) => {
        console.error('Error loading image:', error);
      };
      img.src = result;
    };
    reader.onerror = (error) => {
      console.error('Error reading file:', error);
    };
    reader.readAsDataURL(imageFile);
  };

  const resetEditor = () => {
    const resetState: EditorState = {
      backgroundImage: null,
      textLayers: [],
      availableFonts: fonts
    };
    saveState(resetState);
  };

  if (!mounted) {
    return (
      <main className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
            Adomate Coding by SR
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Professional Image Text Composer
          </p>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading application...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
          Adomate Coding by SR
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Professional Image Text Composer
        </p>
        
        {fontsError && (
          <div className="max-w-2xl mx-auto mb-4 p-3 bg-yellow-100 border border-yellow-400 text-yellow-800 rounded">
            Warning: {fontsError}
          </div>
        )}
        
        {!editorState.backgroundImage ? (
          <ImageUpload onImageUpload={handleImageUpload} />
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <button
                  onClick={undo}
                  disabled={!canUndo}
                  className="px-3 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title={`Undo (${undoCount} steps available)`}
                >
                  ↶ Undo
                </button>
                <button
                  onClick={redo}
                  disabled={!canRedo}
                  className="px-3 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title={`Redo (${redoCount} steps available)`}
                >
                  ↷ Redo
                </button>
                <button
                  onClick={resetEditor}
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                >
                  Reset Editor
                </button>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-600">
                  <span className="font-medium">History:</span> {undoCount} undo • {redoCount} redo
                </div>
                <button
                  onClick={() => {
                    const exportFn = (window as Window & { exportToPNG?: () => void }).exportToPNG;
                    if (exportFn) {
                      exportFn();
                    }
                  }}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                >
                  Export PNG
                </button>
              </div>
            </div>
            <ImageEditor
              editorState={editorState}
              setEditorState={saveState}
            />
          </div>
        )}
      </div>
    </main>
  );
}
