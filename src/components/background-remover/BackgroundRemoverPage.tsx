import { useEffect } from 'react'
import { FileDropzone } from '@/components/common/FileDropzone'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useBackgroundRemoverStore } from '@/stores/backgroundRemoverStore'
import { useBackgroundRemover } from '@/features/background-remover/useBackgroundRemover'
import { formatFileSize } from '@/lib/utils'
import {
  X,
  Download,
  Archive,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Cpu,
  Zap,
} from 'lucide-react'

export function BackgroundRemoverPage() {
  const {
    images,
    isProcessing,
    isModelLoaded,
    addImages,
    removeImage,
    clearImages,
  } = useBackgroundRemoverStore()

  const { initializeModel, processAll, downloadImage, downloadAllAsZip } = useBackgroundRemover()

  // Pre-load the model when the page mounts
  useEffect(() => {
    initializeModel()
  }, [initializeModel])

  const pendingCount = images.filter((i) => i.status === 'pending').length
  const completedCount = images.filter((i) => i.status === 'completed').length

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold mb-1 sm:mb-2">Background Remover</h2>
        <p className="text-sm text-muted-foreground">
          Remove backgrounds from images using AI - runs locally in your browser
        </p>
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <FileDropzone onFilesAccepted={addImages} disabled={isProcessing} />

          {images.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Images ({images.length})
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearImages}
                    disabled={isProcessing}
                  >
                    Clear all
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {images.map((image) => (
                    <div
                      key={image.id}
                      className="relative rounded-lg border overflow-hidden bg-secondary/20"
                    >
                      <div className="aspect-square relative">
                        {/* Original image */}
                        <div className="absolute inset-0 checker-pattern">
                          <img
                            src={image.originalPreview}
                            alt={image.name}
                            className={`w-full h-full object-contain transition-opacity ${
                              image.processedPreview ? 'opacity-0' : 'opacity-100'
                            }`}
                          />
                        </div>
                        {/* Processed image */}
                        {image.processedPreview && (
                          <div className="absolute inset-0 checker-pattern">
                            <img
                              src={image.processedPreview}
                              alt={`${image.name} - no background`}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        )}
                        {/* Processing overlay */}
                        {image.status === 'processing' && (
                          <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center p-4">
                            <Loader2 className="w-8 h-8 animate-spin mb-2" />
                            <Progress value={image.progress} className="w-full h-2" />
                            <p className="text-xs text-muted-foreground mt-1">
                              {image.progress}%
                            </p>
                          </div>
                        )}
                        {/* Error overlay */}
                        {image.status === 'error' && (
                          <div className="absolute inset-0 bg-destructive/10 flex items-center justify-center">
                            <div className="text-center p-4">
                              <AlertCircle className="w-8 h-8 mx-auto text-destructive mb-2" />
                              <p className="text-xs text-destructive">
                                {image.error}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="p-2 bg-card">
                        <div className="flex items-center justify-between">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">
                              {image.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatFileSize(image.size)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            {image.status === 'completed' && (
                              <>
                                <CheckCircle2 className="w-4 h-4 text-green-600" />
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => downloadImage(image.id)}
                                >
                                  <Download className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => removeImage(image.id)}
                              disabled={isProcessing}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Cpu className="w-4 h-4" />
                Local AI Processing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                {isModelLoaded ? (
                  <>
                    <Zap className="w-4 h-4 text-green-600" />
                    <span className="text-green-600">Model ready</span>
                  </>
                ) : (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-muted-foreground">Loading model...</span>
                  </>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Processing happens entirely in your browser. No data is sent to any server.
                First run may be slower while the AI model loads.
              </p>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Button
              className="w-full"
              onClick={processAll}
              disabled={pendingCount === 0 || isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                `Process ${pendingCount} ${pendingCount === 1 ? 'image' : 'images'}`
              )}
            </Button>

            {completedCount > 1 && (
              <Button
                variant="outline"
                className="w-full"
                onClick={downloadAllAsZip}
                disabled={isProcessing}
              >
                <Archive className="w-4 h-4 mr-2" />
                Download all as ZIP
              </Button>
            )}
          </div>

          <Card>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">
                Powered by <strong>@imgly/background-removal</strong>. Uses WebGPU
                when available for faster processing, with WASM fallback for
                compatibility.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
