'use client'

import React, { useRef, useState } from 'react'
import { Image as ImageIcon, Upload, Link, X, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

type ImagePickerProps = {
  value: string
  onChange: (url: string) => void
  placeholder?: string
  fallbackCategory?: string
}

export function ImagePicker({
  value,
  onChange,
  placeholder = '/images/products/placeholder-food.jpg',
  fallbackCategory = 'Burger',
}: ImagePickerProps) {
  const [imageError, setImageError] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageError(false)
    onChange(e.target.value)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Verify it is an image
    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen válido (PNG, JPG, WebP, etc.).')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const result = event.target?.result as string
      if (result) {
        setImageError(false)
        onChange(result)
      }
    }
    reader.readAsDataURL(file)

    // Reset file input so same file can be chosen again if needed
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleClear = () => {
    setImageError(false)
    onChange('')
  }

  const previewSrc = value.trim() || placeholder

  return (
    <div className="space-y-2">
      {/* Visual Image Preview & Quick Controls */}
      <div className="flex items-center gap-3 rounded-brand border border-line bg-cream p-2.5">
        <div className="relative flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-brand border border-line-s bg-paper shadow-2xs">
          {previewSrc && !imageError ? (
            <img
              src={previewSrc}
              alt="Previsualización"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover transition-opacity duration-200"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-1 text-center text-ink-m">
              <ImageIcon className="h-6 w-6 text-ink-m/70" />
              <span className="text-[8px] font-semibold text-ink-m mt-0.5">Sin imagen</span>
            </div>
          )}

          {value && (
            <button
              type="button"
              onClick={handleClear}
              title="Quitar imagen"
              aria-label="Quitar imagen"
              className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-white shadow-xs hover:bg-danger-d cursor-pointer"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-ink truncate">
              {value ? (value.startsWith('data:') ? 'Imagen cargada localmente' : 'Imagen por URL') : 'Imagen del producto'}
            </span>
            {imageError && (
              <span className="inline-flex items-center gap-1 text-[9px] font-bold text-danger">
                <AlertCircle className="h-2.5 w-2.5" /> Error de carga
              </span>
            )}
          </div>
          <p className="text-[10px] text-ink-m leading-tight">
            Ingresa la URL provista por el backend o carga un archivo para previsualizarlo.
          </p>

          <div className="flex items-center gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-[6px] border border-line-s bg-paper px-2 py-1 text-[10px] font-bold text-ink-s hover:border-brand hover:bg-cream-dd hover:text-ink cursor-pointer transition-colors shadow-2xs"
            >
              <Upload className="h-3 w-3 text-brand" /> Subir archivo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            {value && (
              <button
                type="button"
                onClick={handleClear}
                className="text-[10px] font-semibold text-ink-m hover:text-danger hover:underline cursor-pointer px-1"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* URL Input Field */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-ink-m">
          <Link className="h-3.5 w-3.5" />
        </div>
        <input
          type="text"
          value={value}
          onChange={handleUrlChange}
          placeholder="https://... o /images/products/cheeseburger.jpg"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-full rounded-brand border border-line bg-paper pl-8 pr-2.5 py-1.5 text-[12px] text-ink outline-none transition-colors focus:border-brand"
        />
      </div>
    </div>
  )
}
