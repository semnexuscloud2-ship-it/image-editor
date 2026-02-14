import { FileDropzone } from '@/components/common/FileDropzone'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { useConverterStore, OutputFormat } from '@/stores/converterStore'
import { useImageConverter } from '@/features/converter/useImageConverter'
import { formatFileSize } from '@/lib/utils'
import { X, Download, Archive, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'

const formatOptions: { value: OutputFormat; label: string }[] = [
  { value: 'webp', label: 'WebP' },
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPEG' },
]

export function ConverterPage() {
  const {
    files,
    outputFormat,
    quality,
    isProcessing,
    addFiles,
    removeFile,
    clearFiles,
    setOutputFormat,
    setQuality,
  } = useConverterStore()

  const { convertAll, downloadFile, downloadAllAsZip } = useImageConverter()

  const pendingCount = files.filter((f) => f.status === 'pending').length
  const completedCount = files.filter((f) => f.status === 'completed').length

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Batch Image Converter</h2>
        <p className="text-muted-foreground">
          Convert multiple images to WebP, PNG, or JPEG format
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <FileDropzone onFilesAccepted={addFiles} disabled={isProcessing} />

          {files.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Files ({files.length})
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFiles}
                    disabled={isProcessing}
                  >
                    Clear all
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50"
                  >
                    <img
                      src={file.preview}
                      alt={file.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{formatFileSize(file.size)}</span>
                        {file.outputSize && (
                          <>
                            <span>→</span>
                            <span className="text-green-600">
                              {formatFileSize(file.outputSize)}
                            </span>
                          </>
                        )}
                      </div>
                      {file.status === 'processing' && (
                        <Progress value={file.progress} className="h-1 mt-1" />
                      )}
                      {file.status === 'error' && (
                        <p className="text-xs text-destructive mt-1">
                          {file.error}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {file.status === 'processing' && (
                        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                      )}
                      {file.status === 'completed' && (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => downloadFile(file.id)}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      {file.status === 'error' && (
                        <AlertCircle className="w-4 h-4 text-destructive" />
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => removeFile(file.id)}
                        disabled={isProcessing}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Output Format</label>
                <Select
                  value={outputFormat}
                  onValueChange={(value: OutputFormat) => setOutputFormat(value)}
                  disabled={isProcessing}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {formatOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Quality</label>
                  <span className="text-sm text-muted-foreground">{quality}%</span>
                </div>
                <Slider
                  value={[quality]}
                  onValueChange={([value]) => setQuality(value)}
                  min={10}
                  max={100}
                  step={5}
                  disabled={isProcessing}
                />
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Button
              className="w-full"
              onClick={convertAll}
              disabled={pendingCount === 0 || isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Converting...
                </>
              ) : (
                `Convert ${pendingCount} ${pendingCount === 1 ? 'file' : 'files'}`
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
        </div>
      </div>
    </div>
  )
}
