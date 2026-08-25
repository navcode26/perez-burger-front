'use client'

import { Printer, X } from 'lucide-react'
import { type BoardOrder } from '@/lib/data'

type Props = {
  order: BoardOrder | null
  mode: 'ticket' | 'comanda'
  onClose: () => void
}

export function OrderPrintModal({ order, mode, onClose }: Props) {
  if (!order) return null

  const isTicket = mode === 'ticket'

  const handlePrint = () => {
    // Create an isolated hidden iframe for printing
    const iframe = document.createElement('iframe')
    iframe.style.position = 'fixed'
    iframe.style.right = '0'
    iframe.style.bottom = '0'
    iframe.style.width = '0'
    iframe.style.height = '0'
    iframe.style.border = '0'
    document.body.appendChild(iframe)

    const doc = iframe.contentWindow?.document
    if (!doc) return

    // Generate items rows
    const itemsHtml =
      order.items && order.items.length > 0
        ? order.items
            .map(
              (item) => `
              <div class="r-row">
                <span class="r-bold r-item-name">${item.qty}× ${item.name}</span>
                ${
                  isTicket
                    ? `<span class="r-bold r-price">$${(item.price * item.qty).toLocaleString('es-AR')}</span>`
                    : ''
                }
              </div>
              ${item.comment ? `<div class="r-small r-bold" style="padding-left: 10px; color: #444; margin-bottom: 2px;">↳ Nota: ${item.comment}</div>` : ''}
            `,
            )
            .join('')
        : order.detail
            .split(' · ')
            .map(
              (line) => `
              <div class="r-row">
                <span class="r-bold">${line}</span>
              </div>
            `,
            )
            .join('')

    const noteHtml = order.note
      ? `
        <div class="r-note">
          <div class="r-note-title">[!] NOTA ESPECIAL / COCINA:</div>
          <div class="r-bold">${order.note}</div>
        </div>
      `
      : ''

    const totalOrBurgersHtml = isTicket
      ? `
        <div class="r-divider"></div>
        <div class="r-row r-total-row">
          <span>TOTAL:</span>
          <span>${order.total}</span>
        </div>
        <div class="r-right r-small r-muted">IVA Incluido · Consumidor Final</div>
      `
      : `
        <div class="r-divider"></div>
        <div class="r-center r-bold r-kitchen-count">
          TOTAL HAMBURGUESAS: ${order.burgerCount ?? 1}
        </div>
      `

    const currentDate = new Date().toLocaleDateString('es-AR')
    const currentTime = new Date().toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit',
    })

    doc.open()
    doc.write(`
      <!DOCTYPE html>
      <html lang="es">
        <head>
          <meta charset="utf-8" />
          <title>${isTicket ? 'Ticket' : 'Comanda'} ${order.num}</title>
          <style>
            @page {
              size: 80mm auto;
              margin: 0;
            }
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
            }
            html, body {
              width: 80mm;
              margin: 0 auto;
              padding: 4mm 5mm;
              background: #ffffff !important;
              color: #000000 !important;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, ui-monospace, monospace, sans-serif !important;
              font-size: 12px;
              line-height: 1.35;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .r-container {
              width: 100%;
              max-width: 72mm;
              margin: 0 auto;
            }
            .r-center { text-align: center; }
            .r-right { text-align: right; }
            .r-bold { font-weight: 700; }
            .r-black { font-weight: 900; }
            .r-small { font-size: 10px; }
            .r-muted { color: #333333; }
            
            .r-header {
              text-align: center;
              border-bottom: 2px dashed #000000;
              padding-bottom: 8px;
              margin-bottom: 8px;
            }
            .r-title {
              font-size: 16px;
              font-weight: 900;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin-bottom: 2px;
            }
            .r-type-badge {
              display: block;
              margin-top: 6px;
              padding: 3px 0;
              background: #f0f0f0;
              border: 1px solid #cccccc;
              font-weight: 900;
              font-size: 12px;
              text-align: center;
              text-transform: uppercase;
            }

            .r-info {
              border-bottom: 2px dashed #000000;
              padding-bottom: 8px;
              margin-bottom: 8px;
            }
            .r-row {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin: 3px 0;
              width: 100%;
            }
            .r-order-num {
              font-size: 16px;
              font-weight: 900;
            }
            .r-time-badge {
              background: #000000;
              color: #ffffff;
              padding: 2px 6px;
              border-radius: 3px;
              font-weight: 800;
              font-size: 11px;
            }

            .r-items-header {
              font-size: 11px;
              font-weight: 900;
              text-transform: uppercase;
              margin-bottom: 4px;
              letter-spacing: 0.5px;
            }
            .r-items {
              border-bottom: 2px dashed #000000;
              padding-bottom: 8px;
              margin-bottom: 8px;
            }
            .r-item-name {
              flex: 1;
              padding-right: 6px;
            }
            .r-price {
              white-space: nowrap;
            }

            .r-note {
              border: 2px solid #000000;
              padding: 6px 8px;
              margin: 8px 0;
              background: #f4f4f4;
            }
            .r-note-title {
              font-size: 11px;
              font-weight: 900;
              text-transform: uppercase;
              margin-bottom: 2px;
            }

            .r-divider {
              border-bottom: 2px dashed #000000;
              margin: 8px 0;
            }
            .r-total-row {
              font-size: 16px;
              font-weight: 900;
              margin: 4px 0 2px;
            }
            .r-kitchen-count {
              font-size: 13px;
              font-weight: 900;
              padding: 4px 0;
            }

            .r-footer {
              text-align: center;
              margin-top: 8px;
            }
            .r-barcode {
              font-family: monospace;
              font-size: 14px;
              letter-spacing: 4px;
              font-weight: 900;
              margin: 4px 0 2px;
            }
          </style>
        </head>
        <body>
          <div class="r-container">
            <!-- Header -->
            <div class="r-header">
              <div class="r-title">PEREZ'S BURGER</div>
              <div class="r-small r-muted">Av. Corrientes 1234 · CABA</div>
              <div class="r-small r-muted">WhatsApp: +54 11 4000-5555</div>
              <div class="r-type-badge">
                ${isTicket ? '*** TICKET DE VENTA ***' : '*** COMANDA DE COCINA ***'}
              </div>
            </div>

            <!-- Order info -->
            <div class="r-info">
              <div class="r-row">
                <span class="r-order-num">ORDEN: ${order.num}</span>
                <span class="r-time-badge">RETIRO: ${order.time}</span>
              </div>
              <div class="r-row" style="margin-top: 4px;">
                <span>Cliente: <strong>${order.name}</strong></span>
                ${order.phone ? `<span>${order.phone}</span>` : ''}
              </div>
              <div class="r-small r-muted" style="margin-top: 2px;">
                Fecha: ${currentDate} ${currentTime}
              </div>
            </div>

            <!-- Items -->
            <div class="r-items">
              <div class="r-items-header">
                ${isTicket ? 'DETALLE DE PRODUCTOS' : 'ÍTEMS A PREPARAR'}
              </div>
              ${itemsHtml}
            </div>

            <!-- Notes -->
            ${noteHtml}

            <!-- Total or count -->
            ${totalOrBurgersHtml}

            <!-- Footer -->
            <div class="r-footer">
              <div class="r-barcode">|||| | |||||| || |||||</div>
              <div class="r-small r-bold">
                ${isTicket ? '¡Gracias por elegir Perez\'s Burger!' : 'CONTROL DE DESPACHO · COCINA'}
              </div>
            </div>
          </div>
        </body>
      </html>
    `)
    doc.close()

    // Trigger print once iframe contents are loaded
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus()
        iframe.contentWindow?.print()
      } catch (err) {
        console.error('Error triggering iframe print:', err)
        window.print()
      } finally {
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe)
          }
        }, 1500)
      }
    }, 250)
  }

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/40 backdrop-blur-[3px] p-4 animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="relative w-full max-w-sm rounded-[10px] border border-line bg-paper shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header - Screen only */}
        <div className="flex items-center justify-between border-b border-line bg-cream px-4 py-3">
          <div className="flex items-center gap-2">
            <Printer className="h-4 w-4 text-brand" />
            <span className="text-[15px] font-bold text-ink">
              {isTicket ? 'Ticket de Venta' : 'Comanda de Cocina'} {order.num}
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded p-1 text-ink-m hover:bg-cream-dd hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable preview wrapper on screen */}
        <div className="max-h-[72vh] overflow-y-auto p-4 bg-neutral-100 flex justify-center">
          {/* Printable 80mm thermal ticket preview */}
          <div
            id="printable-ticket"
            className="w-[80mm] min-w-[80mm] max-w-[80mm] bg-white p-4 font-mono text-[12px] leading-relaxed text-black shadow-md border border-neutral-300"
          >
            {/* Business Header */}
            <div className="text-center border-b-2 border-dashed border-black pb-2.5 mb-2.5">
              <div className="text-[16px] font-black uppercase tracking-wider">
                PEREZ&apos;S BURGER
              </div>
              <div className="text-[10px] text-neutral-700">
                Av. Corrientes 1234 · CABA
              </div>
              <div className="text-[10px] text-neutral-700">
                WhatsApp: +54 11 4000-5555
              </div>
              <div className="mt-1.5 text-[12px] font-black uppercase bg-neutral-100 py-0.5 border border-neutral-300">
                {isTicket ? '*** TICKET DE VENTA ***' : '*** COMANDA DE COCINA ***'}
              </div>
            </div>

            {/* Order Info */}
            <div className="border-b-2 border-dashed border-black pb-2.5 mb-2.5">
              <div className="flex justify-between items-center text-[15px] font-black">
                <span>ORDEN: {order.num}</span>
                <span className="bg-black text-white px-1.5 py-0.5 rounded text-[11px] font-bold">
                  RETIRO: {order.time}
                </span>
              </div>
              <div className="mt-1.5 flex justify-between text-[11px]">
                <span>Cliente: <strong>{order.name}</strong></span>
                {order.phone && <span>{order.phone}</span>}
              </div>
              <div className="text-[10px] text-neutral-600 mt-0.5">
                Fecha: {new Date().toLocaleDateString('es-AR')} {new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>

            {/* Items breakdown */}
            <div className="border-b-2 border-dashed border-black pb-2.5 mb-2.5">
              <div className="font-black text-[11px] mb-1.5 uppercase tracking-wider">
                {isTicket ? 'DETALLE DE PRODUCTOS' : 'ÍTEMS A PREPARAR'}
              </div>
              {order.items && order.items.length > 0 ? (
                order.items.map((item, idx) => (
                  <div key={idx} className="py-0.5 border-b border-dashed border-neutral-200 last:border-none">
                    <div className="flex justify-between text-[12px]">
                      <span className="font-bold">{item.qty}× {item.name}</span>
                      {isTicket && (
                        <span className="font-semibold">${(item.price * item.qty).toLocaleString('es-AR')}</span>
                      )}
                    </div>
                    {item.comment && (
                      <div className="text-[11px] font-medium text-neutral-700 pl-2.5">
                        ↳ Nota: {item.comment}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                order.detail.split(' · ').map((line, idx) => (
                  <div key={idx} className="flex justify-between py-0.5 text-[12px]">
                    <span className="font-bold">{line}</span>
                  </div>
                ))
              )}
            </div>

            {/* Special Notes / Observations */}
            {order.note && (
              <div className="border-2 border-black p-2 mb-2.5 bg-neutral-100">
                <div className="font-black text-[11px] uppercase text-black">
                  [!] NOTA ESPECIAL / COCINA:
                </div>
                <div className="font-bold text-[12px] mt-0.5 text-black">
                  {order.note}
                </div>
              </div>
            )}

            {/* Summary: Total for Ticket, Burgers count for Kitchen */}
            {isTicket ? (
              <div className="border-b-2 border-dashed border-black pb-2 mb-2.5">
                <div className="flex justify-between text-[16px] font-black">
                  <span>TOTAL:</span>
                  <span>{order.total}</span>
                </div>
                <div className="text-[10px] text-neutral-600 mt-0.5 text-right">
                  IVA Incluido · Consumidor Final
                </div>
              </div>
            ) : (
              <div className="border-b-2 border-dashed border-black pb-2 mb-2.5 text-center">
                <div className="text-[13px] font-black uppercase">
                  TOTAL HAMBURGUESAS: {order.burgerCount ?? 1}
                </div>
              </div>
            )}

            {/* Footer barcode simulation & message */}
            <div className="text-center pt-1 text-neutral-700">
              <div className="font-mono text-[14px] tracking-[0.25em] font-bold select-none text-black">
                |||| | |||||| || |||||
              </div>
              <div className="text-[10px] font-bold mt-1 text-neutral-800">
                {isTicket ? '¡Gracias por elegir Perez\'s Burger!' : 'CONTROL DE DESPACHO · COCINA'}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons - Screen only */}
        <div className="flex items-center justify-between border-t border-line bg-cream px-4 py-3">
          <span className="text-[11px] text-ink-m font-medium">Formato: Térmico 80mm</span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-brand border border-line-s bg-transparent px-3 py-1.5 text-[11px] font-semibold text-ink-s hover:bg-cream-dd cursor-pointer"
            >
              Cerrar
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-brand bg-brand px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-brand-dark cursor-pointer shadow-xs"
            >
              <Printer className="h-3.5 w-3.5" /> Imprimir (80mm)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
