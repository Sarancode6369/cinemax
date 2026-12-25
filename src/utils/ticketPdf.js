import { jsPDF } from 'jspdf'
import logoUrl from '../assets/cinemax-logo.png'
import { formatShowDate, formatTime } from './format.js'

// The built-in PDF fonts have no rupee sign.
const money = (n) => `INR ${n.toLocaleString('en-IN')}`

const loadJpeg = (src) => new Promise((resolve) => {
  const image = new Image()
  image.crossOrigin = 'anonymous' // needed to read pixels from other sites
  image.onload = () => {
    const c = document.createElement('canvas')
    c.width = image.width
    c.height = image.height
    c.getContext('2d').drawImage(image, 0, 0)
    try { resolve(c.toDataURL('image/jpeg', 0.9)) } catch { resolve(null) }
  }
  image.onerror = () => resolve(null) // the ticket is still valid without the picture
  image.src = src
})

export async function downloadTicket(booking, posterUrl, qr) {
  const poster = posterUrl && (await loadJpeg(posterUrl))
  const pdf = new jsPDF({ unit: 'mm', format: 'a5' }) // 148 x 210
  const logo = await loadJpeg(logoUrl)
  if (logo) pdf.addImage(logo, 'JPEG', 10, 5, 58, 19) // 780 x 255 artwork
  pdf.setFillColor(243, 47, 53)
  pdf.rect(0, 28, 148, 1.2, 'F')
  pdf.setTextColor(243, 47, 53).setFont('helvetica', 'bold').setFontSize(13).text('DEMO TICKET', 138, 17, { align: 'right' })

  if (poster) pdf.addImage(poster, 'JPEG', 10, 36, 38, 57)
  pdf.setTextColor(8, 8, 8)
  const x = poster ? 55 : 10
  pdf.setFontSize(17)
  const title = pdf.splitTextToSize(booking.movieTitle, 138 - x)
  pdf.text(title, x, 43)

  let y = 43 + title.length * 8
  const field = (label, value, fx, fy, width) => {
    pdf.setFont('helvetica', 'normal').setFontSize(8).setTextColor(110, 110, 110).text(label, fx, fy)
    pdf.setFont('helvetica', 'bold').setFontSize(10.5).setTextColor(8, 8, 8)
    const lines = pdf.splitTextToSize(String(value), width)
    pdf.text(lines, fx, fy + 5)
    return fy + 6 + lines.length * 5
  }
  y = field('Booking reference', booking.reference, x, y, 138 - x)
  y = field('Theatre and screen', `${booking.cinemaName}, ${booking.cinemaArea}. Screen ${booking.show.screen}`, x, y + 2, 138 - x)
  field('Date and time', `${formatShowDate(booking.show.date)}, ${formatTime(booking.show.time)}`, x, y + 2, 138 - x)

  y = 99
  pdf.setDrawColor(160, 160, 160).setLineDashPattern([2, 1.5], 0).line(10, y, 138, y)
  y = field('Seats', booking.seats.map((s) => s.id).join(', '), 10, y + 8, 128)
  const tiers = [...new Set(booking.seats.map((s) => s.tier))].map((t) => `${t} x ${booking.seats.filter((s) => s.tier === t).length}`)
  y = field('Ticket category', tiers.join(', '), 10, y + 2, 128)
  y = field('Total amount (includes demo convenience fee)', money(booking.total), 10, y + 2, 128)
  y = field('Demo payment status', booking.status, 10, y + 2, 70)

  // Keep the QR code clear of long seat lists.
  if (y > 162) { pdf.addPage(); y = 14 }
  pdf.addImage(qr, 'PNG', 55, y - 2, 38, 38)
  pdf.setFont('helvetica', 'bold').setFontSize(9).setTextColor(217, 35, 43)
  pdf.text('DEMO ONLY. Not valid for entry. No payment was taken.', 74, y + 40, { align: 'center' })
  pdf.save(`CINEMAX-${booking.reference}.pdf`)
}
