interface ConversionMessage {
  type: 'convert'
  imageData: ArrayBuffer
  fileName: string
  outputFormat: 'webp' | 'png' | 'jpeg'
  quality: number
}

interface ConversionResult {
  type: 'progress' | 'complete' | 'error'
  progress?: number
  blob?: Blob
  error?: string
}

self.onmessage = async (e: MessageEvent<ConversionMessage>) => {
  const { type, imageData, outputFormat, quality } = e.data

  if (type !== 'convert') return

  try {
    self.postMessage({ type: 'progress', progress: 10 } as ConversionResult)

    const blob = new Blob([imageData])
    const imageBitmap = await createImageBitmap(blob)

    self.postMessage({ type: 'progress', progress: 30 } as ConversionResult)

    const canvas = new OffscreenCanvas(imageBitmap.width, imageBitmap.height)
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      throw new Error('Failed to get canvas context')
    }

    // For JPEG, fill with white background (no transparency support)
    if (outputFormat === 'jpeg') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }

    ctx.drawImage(imageBitmap, 0, 0)

    self.postMessage({ type: 'progress', progress: 60 } as ConversionResult)

    const mimeType = outputFormat === 'jpeg' ? 'image/jpeg' : `image/${outputFormat}`
    const outputBlob = await canvas.convertToBlob({
      type: mimeType,
      quality: quality / 100,
    })

    self.postMessage({ type: 'progress', progress: 90 } as ConversionResult)

    imageBitmap.close()

    self.postMessage({
      type: 'complete',
      progress: 100,
      blob: outputBlob,
    } as ConversionResult)
  } catch (error) {
    self.postMessage({
      type: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
    } as ConversionResult)
  }
}
