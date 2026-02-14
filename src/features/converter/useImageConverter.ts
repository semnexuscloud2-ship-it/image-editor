import { useCallback } from 'react'
import { useConverterStore, OutputFormat } from '@/stores/converterStore'
import JSZip from 'jszip'

export function useImageConverter() {
  const { files, outputFormat, quality, updateFile, setIsProcessing } = useConverterStore()

  const convertImage = useCallback(
    async (fileId: string, format: OutputFormat, qualityValue: number) => {
      const imageFile = files.find((f) => f.id === fileId)
      if (!imageFile) return

      updateFile(fileId, { status: 'processing', progress: 0 })

      try {
        const worker = new Worker(
          new URL('@/workers/imageProcessor.worker.ts', import.meta.url),
          { type: 'module' }
        )

        const arrayBuffer = await imageFile.file.arrayBuffer()

        return new Promise<void>((resolve, reject) => {
          worker.onmessage = (e) => {
            const { type, progress, blob, error } = e.data

            if (type === 'progress') {
              updateFile(fileId, { progress })
            } else if (type === 'complete' && blob) {
              updateFile(fileId, {
                status: 'completed',
                progress: 100,
                outputBlob: blob,
                outputSize: blob.size,
              })
              worker.terminate()
              resolve()
            } else if (type === 'error') {
              updateFile(fileId, {
                status: 'error',
                error: error || 'Conversion failed',
              })
              worker.terminate()
              reject(new Error(error))
            }
          }

          worker.onerror = (e) => {
            updateFile(fileId, {
              status: 'error',
              error: e.message || 'Worker error',
            })
            worker.terminate()
            reject(e)
          }

          worker.postMessage({
            type: 'convert',
            imageData: arrayBuffer,
            fileName: imageFile.name,
            outputFormat: format,
            quality: qualityValue,
          })
        })
      } catch (error) {
        updateFile(fileId, {
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    },
    [files, updateFile]
  )

  const convertAll = useCallback(async () => {
    setIsProcessing(true)
    const pendingFiles = files.filter((f) => f.status === 'pending')

    for (const file of pendingFiles) {
      await convertImage(file.id, outputFormat, quality)
    }

    setIsProcessing(false)
  }, [files, outputFormat, quality, convertImage, setIsProcessing])

  const downloadFile = useCallback((fileId: string) => {
    const imageFile = files.find((f) => f.id === fileId)
    if (!imageFile?.outputBlob) return

    const baseName = imageFile.name.replace(/\.[^.]+$/, '')
    const extension = outputFormat === 'jpeg' ? 'jpg' : outputFormat
    const fileName = `${baseName}.${extension}`

    const url = URL.createObjectURL(imageFile.outputBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [files, outputFormat])

  const downloadAllAsZip = useCallback(async () => {
    const completedFiles = files.filter((f) => f.status === 'completed' && f.outputBlob)
    if (completedFiles.length === 0) return

    const zip = new JSZip()
    const extension = outputFormat === 'jpeg' ? 'jpg' : outputFormat

    completedFiles.forEach((file) => {
      if (file.outputBlob) {
        const baseName = file.name.replace(/\.[^.]+$/, '')
        zip.file(`${baseName}.${extension}`, file.outputBlob)
      }
    })

    const zipBlob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(zipBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `converted-images-${extension}.zip`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [files, outputFormat])

  return {
    convertImage,
    convertAll,
    downloadFile,
    downloadAllAsZip,
  }
}
