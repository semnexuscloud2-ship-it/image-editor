import { useCallback, useRef } from 'react'
import { useBackgroundRemoverStore } from '@/stores/backgroundRemoverStore'
import JSZip from 'jszip'

// Lazy load the background removal library
let removeBackgroundModule: typeof import('@imgly/background-removal') | null = null

async function getRemoveBackground() {
  if (!removeBackgroundModule) {
    removeBackgroundModule = await import('@imgly/background-removal')
  }
  return removeBackgroundModule.removeBackground
}

export function useBackgroundRemover() {
  const { images, updateImage, setIsProcessing, setIsModelLoaded } = useBackgroundRemoverStore()
  const isInitializedRef = useRef(false)

  const initializeModel = useCallback(async () => {
    if (isInitializedRef.current) return

    try {
      // Pre-load the model by importing the module
      await getRemoveBackground()
      setIsModelLoaded(true)
      isInitializedRef.current = true
    } catch (error) {
      console.error('Failed to initialize background removal model:', error)
    }
  }, [setIsModelLoaded])

  const removeBackground = useCallback(
    async (imageId: string) => {
      const image = images.find((i) => i.id === imageId)
      if (!image) return

      updateImage(imageId, { status: 'processing', progress: 10 })

      try {
        const removeBackgroundFn = await getRemoveBackground()

        updateImage(imageId, { progress: 20 })

        // Convert File to blob URL for processing
        const imageBlob = image.file

        // Process the image with progress callback
        const resultBlob = await removeBackgroundFn(imageBlob, {
          progress: (_key: string, current: number, total: number) => {
            const progressPercent = Math.round(20 + (current / total) * 70)
            updateImage(imageId, { progress: Math.min(progressPercent, 90) })
          },
        })

        updateImage(imageId, { progress: 95 })

        const processedPreview = URL.createObjectURL(resultBlob)

        updateImage(imageId, {
          status: 'completed',
          progress: 100,
          processedBlob: resultBlob,
          processedPreview,
        })
      } catch (error) {
        console.error('Background removal error:', error)
        updateImage(imageId, {
          status: 'error',
          error: error instanceof Error ? error.message : 'Failed to process image',
        })
      }
    },
    [images, updateImage]
  )

  const processAll = useCallback(async () => {
    setIsProcessing(true)
    const pendingImages = images.filter((i) => i.status === 'pending')

    for (const image of pendingImages) {
      await removeBackground(image.id)
    }

    setIsProcessing(false)
  }, [images, removeBackground, setIsProcessing])

  const downloadImage = useCallback((imageId: string) => {
    const image = images.find((i) => i.id === imageId)
    if (!image?.processedBlob) return

    const baseName = image.name.replace(/\.[^.]+$/, '')
    const url = URL.createObjectURL(image.processedBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${baseName}-no-bg.png`
    a.click()
    URL.revokeObjectURL(url)
  }, [images])

  const downloadAllAsZip = useCallback(async () => {
    const completedImages = images.filter(
      (i) => i.status === 'completed' && i.processedBlob
    )
    if (completedImages.length === 0) return

    const zip = new JSZip()

    completedImages.forEach((image) => {
      if (image.processedBlob) {
        const baseName = image.name.replace(/\.[^.]+$/, '')
        zip.file(`${baseName}-no-bg.png`, image.processedBlob)
      }
    })

    const zipBlob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(zipBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'images-no-background.zip'
    a.click()
    URL.revokeObjectURL(url)
  }, [images])

  return {
    initializeModel,
    removeBackground,
    processAll,
    downloadImage,
    downloadAllAsZip,
  }
}
