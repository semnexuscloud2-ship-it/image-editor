import { create } from 'zustand'
import { generateId } from '@/lib/utils'

export interface ProcessingImage {
  id: string
  file: File
  name: string
  size: number
  originalPreview: string
  processedPreview?: string
  processedBlob?: Blob
  status: 'pending' | 'processing' | 'completed' | 'error'
  progress: number
  error?: string
}

interface BackgroundRemoverState {
  images: ProcessingImage[]
  isProcessing: boolean
  isModelLoaded: boolean
  addImages: (files: File[]) => void
  removeImage: (id: string) => void
  clearImages: () => void
  updateImage: (id: string, updates: Partial<ProcessingImage>) => void
  setIsProcessing: (isProcessing: boolean) => void
  setIsModelLoaded: (loaded: boolean) => void
}

export const useBackgroundRemoverStore = create<BackgroundRemoverState>((set) => ({
  images: [],
  isProcessing: false,
  isModelLoaded: false,

  addImages: (newFiles) =>
    set((state) => ({
      images: [
        ...state.images,
        ...newFiles.map((file) => ({
          id: generateId(),
          file,
          name: file.name,
          size: file.size,
          originalPreview: URL.createObjectURL(file),
          status: 'pending' as const,
          progress: 0,
        })),
      ],
    })),

  removeImage: (id) =>
    set((state) => {
      const image = state.images.find((i) => i.id === id)
      if (image?.originalPreview) URL.revokeObjectURL(image.originalPreview)
      if (image?.processedPreview) URL.revokeObjectURL(image.processedPreview)
      return { images: state.images.filter((i) => i.id !== id) }
    }),

  clearImages: () =>
    set((state) => {
      state.images.forEach((image) => {
        if (image.originalPreview) URL.revokeObjectURL(image.originalPreview)
        if (image.processedPreview) URL.revokeObjectURL(image.processedPreview)
      })
      return { images: [] }
    }),

  updateImage: (id, updates) =>
    set((state) => ({
      images: state.images.map((i) =>
        i.id === id ? { ...i, ...updates } : i
      ),
    })),

  setIsProcessing: (isProcessing) => set({ isProcessing }),
  setIsModelLoaded: (isModelLoaded) => set({ isModelLoaded }),
}))
