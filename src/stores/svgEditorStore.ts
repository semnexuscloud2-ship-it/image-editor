import { create } from 'zustand'

export type Tool = 'select' | 'rectangle' | 'circle' | 'line' | 'path' | 'text'

interface SvgEditorState {
  activeTool: Tool
  fillColor: string
  strokeColor: string
  strokeWidth: number
  canvasWidth: number
  canvasHeight: number
  selectedObjectId: string | null
  setActiveTool: (tool: Tool) => void
  setFillColor: (color: string) => void
  setStrokeColor: (color: string) => void
  setStrokeWidth: (width: number) => void
  setCanvasSize: (width: number, height: number) => void
  setSelectedObjectId: (id: string | null) => void
}

export const useSvgEditorStore = create<SvgEditorState>((set) => ({
  activeTool: 'select',
  fillColor: '#3b82f6',
  strokeColor: '#1e40af',
  strokeWidth: 2,
  canvasWidth: 512,
  canvasHeight: 512,
  selectedObjectId: null,

  setActiveTool: (activeTool) => set({ activeTool }),
  setFillColor: (fillColor) => set({ fillColor }),
  setStrokeColor: (strokeColor) => set({ strokeColor }),
  setStrokeWidth: (strokeWidth) => set({ strokeWidth }),
  setCanvasSize: (canvasWidth, canvasHeight) => set({ canvasWidth, canvasHeight }),
  setSelectedObjectId: (selectedObjectId) => set({ selectedObjectId }),
}))
