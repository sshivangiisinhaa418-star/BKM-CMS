const fs = require('node:fs');
const path = require('node:path');

// Magic byte signatures for real file-type verification (defeats spoofed MIME/extensions)
function detectFileSignature(filePath) {
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(16);
  try {
    fs.readSync(fd, buf, 0, 16, 0);
  } finally {
    fs.closeSync(fd);
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpeg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  // GIF: GIF87a or GIF89a
  if (buf.subarray(0, 4).toString('ascii') === 'GIF8') return 'gif';
  // WebP: RIFF....WEBP
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  // PDF: %PDF-
  if (buf.subarray(0, 5).toString('ascii') === '%PDF-') return 'pdf';
  // DOCX (ZIP archive): PK\x03\x04
  if (buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) return 'docx';
  // Legacy DOC (OLE Compound File): D0 CF 11 E0
  if (buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0) return 'doc';

  // SVG check (text-based XML)
  const head = buf.toString('utf8').trimStart();
  if (head.startsWith('<svg') || head.startsWith('<?xml')) return 'svg';

  return 'unknown';
}

// Strip active scripting / XSS payloads from uploaded SVG files
function sanitizeSvgContent(svgText) {
  return svgText
    .replace(/<\s*(script|foreignObject|iframe|object|embed)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|foreignObject|iframe|object|embed)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(href|xlink:href)\s*=\s*("|')\s*(javascript|vbscript|data:text\/html):[^"']*\2/gi, ' $1="#"')
    .replace(/<!ENTITY[\s\S]*?>/gi, ''); // Block XML entity expansion (XXE/Billion Laughs)
}

function verifyAndSanitizeUpload(filePath, originalName, expectedCategory = null) {
  const ext = path.extname(originalName).toLowerCase();
  const sig = detectFileSignature(filePath);
  const isImageSig = ['jpeg', 'png', 'gif', 'webp', 'svg'].includes(sig);
  const isDocSig = ['pdf', 'doc', 'docx'].includes(sig);

  if (!isImageSig && !isDocSig) {
    return { ok: false, error: `Uploaded file failed content verification (unrecognized binary signature for "${ext}").` };
  }

  if (expectedCategory === 'image' && !isImageSig) {
    return { ok: false, error: 'Replacement file must be a valid image (JPG, PNG, GIF, WebP, or SVG).' };
  }
  if (expectedCategory === 'document' && !isDocSig) {
    return { ok: false, error: 'Replacement file must be a valid document (PDF, DOC, or DOCX).' };
  }

  // Ensure SVG actually contains an <svg tag and sanitize it on disk
  if (sig === 'svg') {
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!/<svg[\s>]/i.test(raw)) {
      return { ok: false, error: 'Invalid SVG file: missing <svg> root element.' };
    }
    const clean = sanitizeSvgContent(raw);
    fs.writeFileSync(filePath, clean, 'utf8');
  }

  return { ok: true, mediaType: isDocSig ? 'document' : 'image', signature: sig };
}

function safeResolveWithin(baseDir, filename) {
  const cleanName = path.basename(String(filename || ''));
  const resolved = path.resolve(baseDir, cleanName);
  const baseResolved = path.resolve(baseDir);
  if (!resolved.startsWith(baseResolved + path.sep)) {
    return null;
  }
  return resolved;
}

module.exports = {
  detectFileSignature,
  sanitizeSvgContent,
  verifyAndSanitizeUpload,
  safeResolveWithin,
};
