import { useState, useCallback } from 'react';
import { EditorState } from '@/types/editor';

export function useUndoRedo(initialState: EditorState) {
  const [currentState, setCurrentState] = useState<EditorState>(initialState);
  const [undoStack, setUndoStack] = useState<EditorState[]>([]);
  const [redoStack, setRedoStack] = useState<EditorState[]>([]);

  const saveState = useCallback((newState: EditorState) => {
    setUndoStack(prev => {
      const newStack = [...prev, currentState];
      // Keep only last 20 states for this test project
      if (newStack.length > 20) {
        newStack.shift();
      }
      return newStack;
    });
    setRedoStack([]);
    setCurrentState(newState);
  }, [currentState]);

  const undo = useCallback(() => {
    if (undoStack.length === 0) return;

    const previousState = undoStack[undoStack.length - 1];
    const newUndoStack = undoStack.slice(0, -1);
    
    setRedoStack(prev => [currentState, ...prev]);
    setUndoStack(newUndoStack);
    setCurrentState(previousState);
  }, [undoStack, currentState]);

  const redo = useCallback(() => {
    if (redoStack.length === 0) return;

    const nextState = redoStack[0];
    const newRedoStack = redoStack.slice(1);
    
    setUndoStack(prev => [...prev, currentState]);
    setRedoStack(newRedoStack);
    setCurrentState(nextState);
  }, [redoStack, currentState]);

  const canUndo = undoStack.length > 0;
  const canRedo = redoStack.length > 0;

  return {
    currentState,
    saveState,
    undo,
    redo,
    canUndo,
    canRedo,
    undoCount: undoStack.length,
    redoCount: redoStack.length
  };
} 