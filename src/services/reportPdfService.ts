import { jsPDF } from 'jspdf'
import type { AnalysisReport } from '../types/resume'
import type { JobMatchResult } from '../types/job'
import { APP_NAME } from '../config'

interface YCursor {
  y: number
}

const MARGIN = 16
const PAGE_W = 210
const PAGE_H = 297
const CONTENT_W = PAGE_W - MARGIN * 2

const INK: [number, number, number] = [15, 23, 42]
const MUTED: [number, number, number] = [100, 116, 139]
const PRIMARY: [number, number, number] = [79, 70, 229]
const LINE: [number, number, number] = [226, 232, 240]

function ensureSpace(doc: jsPDF, cursor: YCursor, needed: number): void {
  if (cursor.y + needed > PAGE_H - 20) {
    doc.addPage()
    cursor.y = MARGIN
  }
}

function heading(doc: jsPDF, cursor: YCursor, text: string): void {
  ensureSpace(doc, cursor, 16)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(...PRIMARY)
  doc.text(text, MARGIN, cursor.y)
  cursor.y += 4
  doc.setDrawColor(...LINE)
  doc.setLineWidth(0.3)
  doc.line(MARGIN, cursor.y, PAGE_W - MARGIN, cursor.y)
  cursor.y += 7
}

function bodyText(doc: jsPDF, cursor: YCursor, text: string, options?: { indent?: number; size?: number; color?: [number, number, number] }): void {
  const indent = options?.indent ?? 0
  const size = options?.size ?? 9.5
  const color = options?.color ?? INK
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(size)
  doc.setTextColor(...color)
  const lines = doc.splitTextToSize(text, CONTENT_W - indent) as string[]
  for (const line of lines) {
    ensureSpace(doc, cursor, 6)
    doc.text(line, MARGIN + indent, cursor.y)
    cursor.y += 5
  }
  cursor.y += 2
}

function bullet(doc: jsPDF, cursor: YCursor, text: string): void {
  bodyText(doc, cursor, `•  ${text}`, { indent: 3 })
}

function scoreBar(doc: jsPDF, cursor: YCursor, label: string, score: number): void {
  ensureSpace(doc, cursor, 10)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(...INK)
  doc.text(`${label}: ${score}/100`, MARGIN, cursor.y)
  // track
  doc.setFillColor(226, 232, 240)
  doc.roundedRect(MARGIN + 80, cursor.y - 3, CONTENT_W - 80, 3.4, 1.7, 1.7, 'F')
  // fill
  const tone: [number, number, number] = score >= 80 ? [22, 163, 74] : score >= 60 ? [217, 119, 6] : [220, 38, 38]
  doc.setFillColor(...tone)
  doc.roundedRect(MARGIN + 80, cursor.y - 3, Math.max(2, ((CONTENT_W - 80) * score) / 100), 3.4, 1.7, 1.7, 'F')
  cursor.y += 8
}

function footer(doc: jsPDF): void {
  const pages = doc.getNumberOfPages()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(...MUTED)
    doc.text(
      `${APP_NAME} report — indicative assessment only. Not an official ATS score.`,
      MARGIN,
      PAGE_H - 8,
    )
    doc.text(`Page ${i} of ${pages}`, PAGE_W - MARGIN, PAGE_H - 8, { align: 'right' })
  }
}

export function downloadAnalysisReportPdf(report: AnalysisReport, jobMatch?: JobMatchResult | null): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const cursor: YCursor = { y: MARGIN }

  // Header
  doc.setFillColor(...PRIMARY)
  doc.rect(0, 0, PAGE_W, 26, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(255, 255, 255)
  doc.text(`${APP_NAME} — Resume Analysis Report`, MARGIN, 12)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(224, 231, 255)
  doc.text(`Generated ${new Date().toLocaleString()}`, PAGE_W - MARGIN, 18, { align: 'right' })
  cursor.y = 36

  // Meta
  bodyText(doc, cursor, `File: ${report.fileName}`, { size: 10 })
  bodyText(doc, cursor, `Target role: ${report.targetRole} · Analyzed ${new Date(report.analyzedAt).toLocaleString()}`, { size: 10, color: MUTED })
  cursor.y += 2

  // Score
  heading(doc, cursor, 'Readiness Score (indicative)')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(30)
  doc.setTextColor(...INK)
  doc.text(`${report.score}/100`, MARGIN, cursor.y + 8)
  cursor.y += 14

  for (const item of report.breakdown) {
    scoreBar(doc, cursor, item.label, item.score)
  }
  cursor.y += 2

  // Skills
  heading(doc, cursor, 'Matched Skills')
  bodyText(doc, cursor, report.matchedSkills.join(', ') || 'None detected')
  cursor.y += 1

  heading(doc, cursor, 'Missing / Gap Skills')
  if (report.missingSkills.length === 0) {
    bodyText(doc, cursor, 'None detected — good coverage.')
  } else {
    for (const gap of report.missingSkills) {
      bullet(doc, cursor, `${gap.name} (${gap.demand} demand)`)
    }
  }

  // Strengths / improvements
  heading(doc, cursor, 'Strengths')
  for (const s of report.strengths) bullet(doc, cursor, s)

  heading(doc, cursor, 'Areas for Improvement')
  for (const s of report.improvements) bullet(doc, cursor, s)

  // Recommendations
  heading(doc, cursor, 'AI Improvement Suggestions')
  for (const rec of report.recommendations) {
    bullet(doc, cursor, `[${rec.priority.toUpperCase()}] ${rec.title} — ${rec.detail}`)
  }

  // ATS checklist
  heading(doc, cursor, 'ATS Readability Checklist')
  for (const item of report.atsChecklist) {
    bullet(doc, cursor, `${item.passed ? 'PASS' : 'ATTENTION'} — ${item.label}: ${item.detail}`)
  }

  // Optional job match
  if (jobMatch) {
    heading(doc, cursor, `Job Matching Details (${jobMatch.matchPercentage}% indicative match)`)
    bodyText(doc, cursor, `Matched: ${jobMatch.matchedSkills.join(', ') || '—'}`)
    bodyText(doc, cursor, `Missing: ${jobMatch.missingSkills.join(', ') || '—'}`)
    cursor.y += 1
    heading(doc, cursor, 'Match Suggestions')
    for (const s of jobMatch.suggestions) bullet(doc, cursor, s)
  }

  footer(doc)
  doc.save(`${report.fileName.replace(/\.[^.]+$/, '')}_ResumeAI_Report.pdf`)
}
