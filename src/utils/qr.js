import QRCode from 'qrcode'

// The code carries only the demo reference, labelled so it can't pass as a real ticket.
export const qrPayload = (reference) => `CINEMAX DEMO TICKET ${reference}`
export const qrDataUrl = (reference) => QRCode.toDataURL(qrPayload(reference), { width: 480, margin: 2, errorCorrectionLevel: 'M' })
