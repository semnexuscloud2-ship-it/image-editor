import { useRef, useEffect, useState, useCallback } from 'react'
import { Canvas as FabricCanvas, Rect, Circle, Line, IText, FabricObject, FabricImage } from 'fabric'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { useSvgEditorStore, Tool } from '@/stores/svgEditorStore'
import {
  MousePointer2,
  Square,
  Circle as CircleIcon,
  Minus,
  Type,
  Trash2,
  Download,
  Layers,
  ChevronUp,
  ChevronDown,
  ImagePlus,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const tools: { id: Tool; icon: React.ElementType; label: string }[] = [
  { id: 'select', icon: MousePointer2, label: 'Select' },
  { id: 'rectangle', icon: Square, label: 'Rectangle' },
  { id: 'circle', icon: CircleIcon, label: 'Circle' },
  { id: 'line', icon: Minus, label: 'Line' },
  { id: 'text', icon: Type, label: 'Text' },
]

const presetShapes = [
  { name: 'Star', path: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' },
  { name: 'Heart', path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z' },
  { name: 'Triangle', path: 'M12 2L2 22h20L12 2z' },
  { name: 'Arrow', path: 'M12 2L4 10h6v10h4V10h6L12 2z' },
]

export function SvgEditorPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fabricRef = useRef<FabricCanvas | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [objects, setObjects] = useState<FabricObject[]>([])

  const {
    activeTool,
    fillColor,
    strokeColor,
    strokeWidth,
    canvasWidth,
    canvasHeight,
    setActiveTool,
    setFillColor,
    setStrokeColor,
    setStrokeWidth,
  } = useSvgEditorStore()

  const updateObjectsList = useCallback(() => {
    if (fabricRef.current) {
      setObjects([...fabricRef.current.getObjects()])
    }
  }, [])

  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = new FabricCanvas(canvasRef.current, {
      width: canvasWidth,
      height: canvasHeight,
      backgroundColor: '#ffffff',
      selection: true,
    })

    fabricRef.current = canvas

    canvas.on('object:added', updateObjectsList)
    canvas.on('object:removed', updateObjectsList)
    canvas.on('object:modified', updateObjectsList)

    return () => {
      canvas.dispose()
      fabricRef.current = null
    }
  }, [canvasWidth, canvasHeight, updateObjectsList])

  useEffect(() => {
    const canvas = fabricRef.current
    if (!canvas) return

    canvas.isDrawingMode = false
    canvas.selection = activeTool === 'select'

    const handleMouseDown = (e: { pointer?: { x: number; y: number } }) => {
      if (activeTool === 'select' || !e.pointer) return

      const { x, y } = e.pointer
      let obj: FabricObject | null = null

      switch (activeTool) {
        case 'rectangle':
          obj = new Rect({
            left: x - 50,
            top: y - 50,
            width: 100,
            height: 100,
            fill: fillColor,
            stroke: strokeColor,
            strokeWidth: strokeWidth,
          })
          break
        case 'circle':
          obj = new Circle({
            left: x - 50,
            top: y - 50,
            radius: 50,
            fill: fillColor,
            stroke: strokeColor,
            strokeWidth: strokeWidth,
          })
          break
        case 'line':
          obj = new Line([x, y, x + 100, y], {
            stroke: strokeColor,
            strokeWidth: strokeWidth,
          })
          break
        case 'text':
          obj = new IText('Text', {
            left: x,
            top: y,
            fill: fillColor,
            fontSize: 24,
            fontFamily: 'Arial',
          })
          break
      }

      if (obj) {
        canvas.add(obj)
        canvas.setActiveObject(obj)
        canvas.renderAll()
        setActiveTool('select')
      }
    }

    canvas.on('mouse:down', handleMouseDown)

    return () => {
      canvas.off('mouse:down', handleMouseDown)
    }
  }, [activeTool, fillColor, strokeColor, strokeWidth, setActiveTool])

  const deleteSelected = useCallback(() => {
    const canvas = fabricRef.current
    if (!canvas) return

    const activeObjects = canvas.getActiveObjects()
    activeObjects.forEach((obj) => canvas.remove(obj))
    canvas.discardActiveObject()
    canvas.renderAll()
  }, [])

  const bringForward = useCallback(() => {
    const canvas = fabricRef.current
    const activeObject = canvas?.getActiveObject()
    if (canvas && activeObject) {
      canvas.bringObjectForward(activeObject)
      canvas.renderAll()
      updateObjectsList()
    }
  }, [updateObjectsList])

  const sendBackward = useCallback(() => {
    const canvas = fabricRef.current
    const activeObject = canvas?.getActiveObject()
    if (canvas && activeObject) {
      canvas.sendObjectBackwards(activeObject)
      canvas.renderAll()
      updateObjectsList()
    }
  }, [updateObjectsList])

  const exportSvg = useCallback(() => {
    const canvas = fabricRef.current
    if (!canvas) return

    const svg = canvas.toSVG()
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'icon.svg'
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  const exportPng = useCallback(() => {
    const canvas = fabricRef.current
    if (!canvas) return

    const dataUrl = canvas.toDataURL({ format: 'png', multiplier: 2 })
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = 'icon.png'
    a.click()
  }, [])

  const addPresetShape = useCallback((pathData: string) => {
    const canvas = fabricRef.current
    if (!canvas) return

    import('fabric').then(({ Path }) => {
      const path = new Path(pathData, {
        left: canvasWidth / 2 - 50,
        top: canvasHeight / 2 - 50,
        fill: fillColor,
        stroke: strokeColor,
        strokeWidth: strokeWidth,
        scaleX: 4,
        scaleY: 4,
      })
      canvas.add(path)
      canvas.setActiveObject(path)
      canvas.renderAll()
    })
  }, [canvasWidth, canvasHeight, fillColor, strokeColor, strokeWidth])

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const canvas = fabricRef.current
    const file = e.target.files?.[0]
    if (!canvas || !file) return

    const reader = new FileReader()
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string
      if (!dataUrl) return

      const img = await FabricImage.fromURL(dataUrl)

      // Scale image to fit canvas while maintaining aspect ratio
      const maxSize = Math.min(canvasWidth, canvasHeight) * 0.8
      const scale = Math.min(maxSize / img.width!, maxSize / img.height!)

      img.set({
        left: canvasWidth / 2 - (img.width! * scale) / 2,
        top: canvasHeight / 2 - (img.height! * scale) / 2,
        scaleX: scale,
        scaleY: scale,
      })

      canvas.add(img)
      canvas.setActiveObject(img)
      canvas.renderAll()
    }
    reader.readAsDataURL(file)

    // Reset input so the same file can be uploaded again
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [canvasWidth, canvasHeight])

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold mb-1 sm:mb-2">SVG Icon Editor</h2>
        <p className="text-sm text-muted-foreground">
          Create and edit vector icons with basic shapes
        </p>
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-[280px_1fr_220px]">
        {/* Tools Panel */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Tools</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                {tools.map(({ id, icon: Icon, label }) => (
                  <Button
                    key={id}
                    variant={activeTool === id ? 'default' : 'outline'}
                    size="sm"
                    className="flex flex-col h-auto py-2"
                    onClick={() => setActiveTool(id)}
                  >
                    <Icon className="w-5 h-5 mb-1" />
                    <span className="text-xs">{label}</span>
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="flex flex-col h-auto py-2"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus className="w-5 h-5 mb-1" />
                  <span className="text-xs">Image</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex flex-col h-auto py-2"
                  onClick={deleteSelected}
                >
                  <Trash2 className="w-5 h-5 mb-1" />
                  <span className="text-xs">Delete</span>
                </Button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Properties</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Fill Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={fillColor}
                    onChange={(e) => setFillColor(e.target.value)}
                    className="w-10 h-10 rounded border cursor-pointer"
                  />
                  <input
                    type="text"
                    value={fillColor}
                    onChange={(e) => setFillColor(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-md border text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Stroke Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={strokeColor}
                    onChange={(e) => setStrokeColor(e.target.value)}
                    className="w-10 h-10 rounded border cursor-pointer"
                  />
                  <input
                    type="text"
                    value={strokeColor}
                    onChange={(e) => setStrokeColor(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-md border text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Stroke Width</label>
                  <span className="text-sm text-muted-foreground">{strokeWidth}px</span>
                </div>
                <Slider
                  value={[strokeWidth]}
                  onValueChange={([value]) => setStrokeWidth(value)}
                  min={0}
                  max={20}
                  step={1}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Preset Shapes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {presetShapes.map((shape) => (
                  <Button
                    key={shape.name}
                    variant="outline"
                    size="sm"
                    onClick={() => addPresetShape(shape.path)}
                  >
                    {shape.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Canvas */}
        <div className="flex justify-center order-first lg:order-none">
          <div className="border rounded-lg overflow-hidden bg-white shadow-sm max-w-full overflow-x-auto">
            <canvas ref={canvasRef} className="checker-pattern" />
          </div>
        </div>

        {/* Layers & Export */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Layers className="w-4 h-4" />
                Layers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {objects.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No objects yet
                  </p>
                ) : (
                  objects.map((obj, index) => (
                    <div
                      key={index}
                      className={cn(
                        'flex items-center justify-between p-2 rounded text-sm cursor-pointer hover:bg-secondary',
                        fabricRef.current?.getActiveObject() === obj && 'bg-secondary'
                      )}
                      onClick={() => {
                        fabricRef.current?.setActiveObject(obj)
                        fabricRef.current?.renderAll()
                      }}
                    >
                      <span className="truncate">
                        {obj.type || 'Object'} {index + 1}
                      </span>
                    </div>
                  ))
                )}
              </div>
              {objects.length > 0 && (
                <div className="flex gap-2 mt-3 pt-3 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={bringForward}
                  >
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={sendBackward}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Export</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full" onClick={exportSvg}>
                <Download className="w-4 h-4 mr-2" />
                Export SVG
              </Button>
              <Button variant="outline" className="w-full" onClick={exportPng}>
                <Download className="w-4 h-4 mr-2" />
                Export PNG
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
