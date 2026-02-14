import { useCallback } from 'react'
import { useDropzone, Accept } from 'react-dropzone'
import { Upload } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileDropzoneProps {
  onFilesAccepted: (files: File[]) => void
  accept?: Accept
  maxFiles?: number
  multiple?: boolean
  disabled?: boolean
  className?: string
}

export function FileDropzone({
  onFilesAccepted,
  accept = { 'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp'] },
  maxFiles,
  multiple = true,
  disabled = false,
  className,
}: FileDropzoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFilesAccepted(acceptedFiles)
      }
    },
    [onFilesAccepted]
  )

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept,
    maxFiles,
    multiple,
    disabled,
  })

  return (
    <div
      {...getRootProps()}
      className={cn(
        'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
        isDragActive && !isDragReject && 'border-primary bg-primary/5',
        isDragReject && 'border-destructive bg-destructive/5',
        !isDragActive && !disabled && 'border-muted-foreground/25 hover:border-primary/50 hover:bg-secondary/50',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      <input {...getInputProps()} />
      <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
      {isDragActive ? (
        <p className="text-lg font-medium">Drop the files here...</p>
      ) : (
        <>
          <p className="text-lg font-medium mb-2">
            Drag & drop images here, or click to select
          </p>
          <p className="text-sm text-muted-foreground">
            Supports PNG, JPG, JPEG, GIF, WebP, BMP
          </p>
        </>
      )}
    </div>
  )
}
