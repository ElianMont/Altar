/* eslint-disable no-bitwise */
/**
 * Genera los iconos PNG requeridos por la PWA (192, 512, maskable-512 y
 * apple-touch-icon) sin dependencias externas: dibuja pixeles a mano
 * (fondo navy + cruz dorada) y codifica el PNG usando zlib (nativo de Node).
 *
 * Uso: node scripts/generate-icons.js
 */
const fs = require('fs')
const path = require('path')
const zlib = require('zlib')

const NAVY = [0x15, 0x2a, 0x47]
const GOLD = [0xd6, 0xac, 0x47]

function crc32(buffer) {
  let crc = 0xffffffff
  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i]
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii')
  const lengthBuffer = Buffer.alloc(4)
  lengthBuffer.writeUInt32BE(data.length, 0)

  const crcBuffer = Buffer.alloc(4)
  crcBuffer.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0)

  return Buffer.concat([lengthBuffer, typeBuffer, data, crcBuffer])
}

function drawIcon(size, { maskable = false } = {}) {
  const pixels = Buffer.alloc(size * size * 4)

  const setPixel = (x, y, [r, g, b], a = 255) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return
    const offset = (y * size + x) * 4
    pixels[offset] = r
    pixels[offset + 1] = g
    pixels[offset + 2] = b
    pixels[offset + 3] = a
  }

  // Fondo navy
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      setPixel(x, y, NAVY)
    }
  }

  // Cruz dorada centrada. En iconos maskable se reduce al area segura (~66%).
  const scale = maskable ? 0.34 : 0.5
  const armThickness = size * scale * 0.24
  const armLength = size * scale

  const cx = size / 2
  const cy = size / 2

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const withinVerticalArm = Math.abs(x - cx) <= armThickness / 2 && Math.abs(y - cy) <= armLength / 2
      const withinHorizontalArm =
        Math.abs(y - cy) <= armThickness / 2 && Math.abs(x - cx) <= armLength * 0.62
      if (withinVerticalArm || withinHorizontalArm) {
        setPixel(x, y, GOLD)
      }
    }
  }

  return pixels
}

function encodePng(size, pixels) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

  const ihdrData = Buffer.alloc(13)
  ihdrData.writeUInt32BE(size, 0)
  ihdrData.writeUInt32BE(size, 4)
  ihdrData.writeUInt8(8, 8) // bit depth
  ihdrData.writeUInt8(6, 9) // color type RGBA
  ihdrData.writeUInt8(0, 10)
  ihdrData.writeUInt8(0, 11)
  ihdrData.writeUInt8(0, 12)

  const rawWithFilters = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y += 1) {
    const srcStart = y * size * 4
    const destStart = y * (size * 4 + 1)
    rawWithFilters[destStart] = 0 // sin filtro
    pixels.copy(rawWithFilters, destStart + 1, srcStart, srcStart + size * 4)
  }

  const idatData = zlib.deflateSync(rawWithFilters)

  return Buffer.concat([
    signature,
    chunk('IHDR', ihdrData),
    chunk('IDAT', idatData),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function writeIcon(fileName, size, options) {
  const pixels = drawIcon(size, options)
  const png = encodePng(size, pixels)
  const outPath = path.join(__dirname, '..', 'public', 'icons', fileName)
  fs.writeFileSync(outPath, png)
  console.log(`Generado: ${outPath}`)
}

const iconsDir = path.join(__dirname, '..', 'public', 'icons')
fs.mkdirSync(iconsDir, { recursive: true })

writeIcon('icon-192.png', 192)
writeIcon('icon-512.png', 512)
writeIcon('icon-maskable-512.png', 512, { maskable: true })
writeIcon('apple-touch-icon.png', 180)
