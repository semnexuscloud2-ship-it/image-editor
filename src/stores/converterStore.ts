import { create } from 'zustand'
import { generateId } from '@/lib/utils'

export type OutputFormat = 'webp' | 'png' | 'jpeg'

export interface ImageFile {
  id: string
  file: File
  name: string
  size: number
  preview: string
  status: 'pending' | 'processing' | 'completed' | 'error'
  progress: number
  outputBlob?: Blob
  outputSize?: number
  error?: string
}

interface ConverterState {
  files: ImageFile[]
  outputFormat: OutputFormat
  quality: number
  isProcessing: boolean
  addFiles: (files: File[]) => void
  removeFile: (id: string) => void
  clearFiles: () => void
  setOutputFormat: (format: OutputFormat) => void
  setQuality: (quality: number) => void
  updateFile: (id: string, updates: Partial<ImageFile>) => void
  setIsProcessing: (isProcessing: boolean) => void
}

export const useConverterStore = create<ConverterState>((set) => ({
  files: [],
  outputFormat: 'webp',
  quality: 80,
  isProcessing: false,

  addFiles: (newFiles) =>
    set((state) => ({
      files: [
        ...state.files,
        ...newFiles.map((file) => ({
          id: generateId(),
          file,
          name: file.name,
          size: file.size,
          preview: URL.createObjectURL(file),
          status: 'pending' as const,
          progress: 0,
        })),
      ],
    })),

  removeFile: (id) =>
    set((state) => {
      const file = state.files.find((f) => f.id === id)
      if (file?.preview) {
        URL.revokeObjectURL(file.preview)
      }
      if (file?.outputBlob) {
        URL.revokeObjectURL(URL.createObjectURL(file.outputBlob))
      }
      return { files: state.files.filter((f) => f.id !== id) }
    }),

  clearFiles: () =>
    set((state) => {
      state.files.forEach((file) => {
        if (file.preview) URL.revokeObjectURL(file.preview)
      })
      return { files: [] }
    }),

  setOutputFormat: (outputFormat) => set({ outputFormat }),
  setQuality: (quality) => set({ quality }),

  updateFile: (id, updates) =>
    set((state) => ({
      files: state.files.map((f) =>
        f.id === id ? { ...f, ...updates } : f
      ),
    })),

  setIsProcessing: (isProcessing) => set({ isProcessing }),
}))
