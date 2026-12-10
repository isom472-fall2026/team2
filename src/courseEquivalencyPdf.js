import formBackground from './assets/course-equivalency-template-1.png'
import rulesBackground from './assets/course-equivalency-template-2.png'
import { COURSE_CREDITS } from './courseCredits'

// The backgrounds are rendered from the supplied landscape Letter form. These
// coordinates are PDF points from its top left, independent of the print resolution.
const pageWidth = 792
const pageHeight = 612
const rowEdges = [228.75, 257.25, 285.75, 314.75, 342.25, 369.25, 396.75]
const kuColumns = [31.5, 143.25, 178.25, 334.25, 409.75]
const hostColumns = [423.25, 464.75, 639.25, 745.5, 774.25]
const columns = [
  [kuColumns[1], kuColumns[2]], [kuColumns[2], kuColumns[3]], [kuColumns[3], kuColumns[4]],
  [hostColumns[0], hostColumns[1]], [hostColumns[1], hostColumns[2]],
  [hostColumns[2], hostColumns[3]], [hostColumns[3], hostColumns[4]],
]
const rowsPerPage = rowEdges.length - 1
const minRowHeight = 27
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

async function loadImage(url) {
  const image = new Image()
  image.src = url
  await image.decode()
  return image
}

function wrapText(context, value, width) {
  const words = String(value ?? '').trim().split(/\s+/u).filter(Boolean)
  const lines = []
  let line = ''
  const fits = (text) => context.measureText(text).width <= width

  for (const word of words) {
    const joined = line ? `${line} ${word}` : word
    if (fits(joined)) {
      line = joined
      continue
    }
    if (line) lines.push(line)
    line = ''

    if (fits(word)) {
      line = word
      continue
    }
    for (const { segment } of graphemes.segment(word)) {
      if (line && !fits(line + segment)) {
        lines.push(line)
        line = ''
      }
      line += segment
    }
  }

  if (line) lines.push(line)
  return lines
}

function setFont(context, size) {
  context.font = `${size}px Arial, sans-serif`
}

function drawLines(context, lines, x, centerY, width, lineHeight) {
  const firstLetter = lines.join(' ').match(/\p{Letter}/u)?.[0] ?? ''
  context.direction = /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(firstLetter) ? 'rtl' : 'ltr'
  let y = centerY - (lines.length - 1) * lineHeight / 2
  for (const line of lines) {
    context.fillText(line, x, y, width)
    y += lineHeight
  }
}

function drawHeader(context, application, cycle, hostName) {
  const name = [application.first_name, application.middle_name, application.last_name].filter(Boolean).join(' ')
  const semester = cycle ? [cycle.semester, cycle.academic_year].filter(Boolean).join(' ') : ''
  const fields = [
    { value: name, x: 677, y: 154, width: 66 },
    { value: application.student_id, x: 556, y: 154, width: 54, singleLine: true },
    { value: application.phone_number, x: 457, y: 154, width: 47, singleLine: true },
    { value: application.credits_passed, x: 273, y: 154, width: 48, singleLine: true },
    { value: application.gpa, x: 675, y: 171, width: 27, singleLine: true },
    { value: application.major, x: 488, y: 171, width: 73 },
    { value: semester, x: 302, y: 171, width: 125 },
  ]

  context.textAlign = 'right'
  for (const { value, x, y, width, singleLine } of fields) {
    const text = String(value ?? '').trim()
    if (!text) continue
    setFont(context, 8.5)
    let lines = singleLine ? [text] : wrapText(context, text, width)
    if (singleLine && context.measureText(text).width > width) setFont(context, 7.5)
    if (lines.length > 2) {
      setFont(context, 7)
      lines = wrapText(context, text, width)
    }
    if (lines.length > 2) lines = [text]
    drawLines(context, lines, x, y, width, 8)
  }

  context.textAlign = 'center'
  setFont(context, 9)
  const host = wrapText(context, hostName, 340)
  drawLines(context, host, 599, 188, 340, 9)
}

function prepareRow(context, pairing, index) {
  if (!pairing.ku_course) throw new Error('A saved KU equivalent could not be read from the course catalog.')
  const values = [
    COURSE_CREDITS, pairing.ku_course.course_name, pairing.ku_course.course_display_code,
    pairing.host_credits, pairing.host_course_title, pairing.host_course_code, index + 1,
  ]
  for (let size = 8.5; size >= 7; size -= 0.5) {
    setFont(context, size)
    const cells = columns.map(([left, right], column) => wrapText(context, values[column], right - left - 8))
    const lineHeight = size + 2
    const slots = Math.ceil((Math.max(...cells.map((cell) => cell.length)) * lineHeight + 5) / minRowHeight)
    if (slots <= rowsPerPage) return { cells, slots, size, lineHeight }
  }
  throw new Error('A course title or code is too long to fit on the form.')
}

function drawRow(context, row, startSlot) {
  const endSlot = startSlot + row.slots
  // A long title can use extra row space. Remove only the intervening horizontal
  // lines so both sides stay aligned and every outer border remains from the form.
  context.fillStyle = '#fff'
  for (let slot = startSlot + 1; slot < endSlot; slot += 1) {
    for (const edges of [kuColumns, hostColumns]) {
      for (let column = 1; column < edges.length; column += 1) {
        context.fillRect(edges[column - 1] + 0.5, rowEdges[slot] - 0.65, edges[column] - edges[column - 1] - 1, 1.3)
      }
    }
  }

  context.fillStyle = '#000'
  setFont(context, row.size)
  const y = (rowEdges[startSlot] + rowEdges[endSlot]) / 2
  row.cells.forEach((lines, index) => {
    const [left, right] = columns[index]
    drawLines(context, lines, (left + right) / 2, y, right - left - 8, row.lineHeight)
  })
}

export async function buildCourseEquivalencyPdf({ application, cycle, hostName, pairings }) {
  const [{ jsPDF }, form, rules] = await Promise.all([import('jspdf'), loadImage(formBackground), loadImage(rulesBackground)])
  const canvas = document.createElement('canvas')
  canvas.width = form.naturalWidth
  canvas.height = form.naturalHeight
  const context = canvas.getContext('2d', { alpha: false })
  if (!context) throw new Error('The course equivalency form could not be drawn.')
  context.scale(canvas.width / pageWidth, canvas.height / pageHeight)
  context.textBaseline = 'middle'

  const documentPdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'letter', compress: true })
  documentPdf.setLanguage('ar')
  documentPdf.setProperties({ title: 'KU course equivalency form' })

  const startPage = () => {
    context.drawImage(form, 0, 0, pageWidth, pageHeight)
    drawHeader(context, application, cycle, hostName)
  }
  const addPageImage = () => documentPdf.addImage(canvas, 'PNG', 0, 0, pageWidth, pageHeight, undefined, 'FAST')

  startPage()
  let slot = 0
  pairings.forEach((pairing, index) => {
    const row = prepareRow(context, pairing, index)
    if (slot + row.slots > rowsPerPage) {
      addPageImage()
      documentPdf.addPage()
      startPage()
      slot = 0
    }
    drawRow(context, row, slot)
    slot += row.slots
  })

  addPageImage()
  documentPdf.addPage()
  context.drawImage(rules, 0, 0, pageWidth, pageHeight)
  addPageImage()
  return documentPdf
}

export async function downloadCourseEquivalencyPdf(data) {
  const pdf = await buildCourseEquivalencyPdf(data)
  pdf.save(`KU-course-equivalency-${data.application.application_id}.pdf`)
}
