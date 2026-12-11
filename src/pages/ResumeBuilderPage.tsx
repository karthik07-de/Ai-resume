import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import { jsPDF } from 'jspdf'
import { BriefcaseBusiness, Code2, Download, FilePenLine, ImagePlus, Mail, MapPin, Phone, Plus, Trash2 } from 'lucide-react'
import { Button } from '../components/common/Button'
import { Card, CardBody, CardHeader } from '../components/common/Card'

interface ResumeDetails {
  name: string
  title: string
  email: string
  phone: string
  location: string
  github: string
  linkedin: string
  summary: string
  skills: string
  experience: string
  education: string
  projects: string
}

const INITIAL_DETAILS: ResumeDetails = {
  name: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  github: '',
  linkedin: '',
  summary: '',
  skills: '',
  experience: '',
  education: '',
  projects: '',
}

function createSquarePhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('The photo could not be read. Please try another file.'))
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('The photo could not be read. Please try another file.'))
        return
      }

      const image = new Image()
      image.onerror = () => reject(new Error('This image could not be opened. Please choose a PNG or JPEG photo.'))
      image.onload = () => {
        const cropSize = Math.min(image.naturalWidth, image.naturalHeight)
        if (!cropSize || image.naturalWidth * image.naturalHeight > 40_000_000) {
          reject(new Error('This photo has unsupported dimensions. Please choose a smaller image.'))
          return
        }

        const canvas = document.createElement('canvas')
        canvas.width = 512
        canvas.height = 512
        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('The photo could not be processed in this browser.'))
          return
        }

        const sourceX = (image.naturalWidth - cropSize) / 2
        const sourceY = (image.naturalHeight - cropSize) / 2
        context.drawImage(image, sourceX, sourceY, cropSize, cropSize, 0, 0, 512, 512)
        resolve(canvas.toDataURL('image/png'))
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

function sectionTitle(doc: jsPDF, title: string, y: number): number {
  if (y > 266) {
    doc.addPage()
    y = 20
  }
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(79, 70, 229)
  doc.text(title.toUpperCase(), 16, y)
  doc.setDrawColor(226, 232, 240)
  doc.line(16, y + 2, 194, y + 2)
  return y + 8
}

function bodyText(doc: jsPDF, text: string, y: number): number {
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(30, 41, 59)
  const lines = doc.splitTextToSize(text, 178) as string[]
  lines.forEach((line) => {
    if (y > 278) {
      doc.addPage()
      y = 20
    }
    doc.text(line, 16, y)
    y += 5
  })
  return y + 2
}

function addContinuationHeader(doc: jsPDF, name: string): void {
  doc.setFillColor(79, 70, 229)
  doc.rect(0, 0, 210, 18, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(255, 255, 255)
  doc.text(`${name || 'Your Name'} - Continued`, 16, 12, { maxWidth: 178 })
}

export default function ResumeBuilderPage() {
  const [details, setDetails] = useState<ResumeDetails>(INITIAL_DETAILS)
  const [additionalPages, setAdditionalPages] = useState<string[]>([])
  const [photo, setPhoto] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const photoInput = useRef<HTMLInputElement>(null)

  const updateField = (field: keyof ResumeDetails, value: string) => {
    setDetails((current) => ({ ...current, [field]: value }))
  }

  const updateAdditionalPage = (index: number, value: string) => {
    setAdditionalPages((current) => current.map((page, pageIndex) => (
      pageIndex === index ? value : page
    )))
  }

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setPhotoError('Choose a JPEG or PNG image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('The photo must be 5 MB or smaller.')
      return
    }

    setPhotoError(null)
    try {
      setPhoto(await createSquarePhoto(file))
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'The photo could not be processed.')
    }
  }

  const hasContent = useMemo(
    () => Object.values(details).some((value) => value.trim().length > 0) || additionalPages.length > 0,
    [details, additionalPages],
  )

  const downloadPdf = () => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' })
    const contact = [
      details.email,
      details.phone,
      details.location,
      details.github && `GitHub: ${details.github}`,
      details.linkedin && `LinkedIn: ${details.linkedin}`,
    ].filter(Boolean).join('  |  ')
    const contactStartY = photo ? 31 : 30
    const contactLines = contact
      ? doc.splitTextToSize(contact, photo ? 142 : 178) as string[]
      : []
    const headerHeight = Math.max(
      photo ? 45 : 34,
      contactStartY + Math.max(contactLines.length - 1, 0) * 4 + 6,
    )
    doc.setFillColor(79, 70, 229)
    doc.rect(0, 0, 210, headerHeight, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(20)
    doc.setTextColor(255, 255, 255)
    doc.text(details.name || 'Your Name', 16, 17, { maxWidth: photo ? 142 : 178 })
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.text(details.title || 'Professional Title', 16, 24, { maxWidth: photo ? 142 : 178 })

    doc.setFontSize(8.5)
    if (contactLines.length) doc.text(contactLines, 16, contactStartY)
    if (photo) doc.addImage(photo, 'PNG', 169, 7, 25, 25)

    let y = headerHeight + 9
    const sections: Array<[string, string]> = [
      ['Professional Summary', details.summary],
      ['Skills', details.skills],
      ['Experience', details.experience],
      ['Education', details.education],
      ['Projects', details.projects],
    ]

    sections.forEach(([title, content]) => {
      if (!content.trim()) return
      y = sectionTitle(doc, title, y)
      y = bodyText(doc, content, y)
      y += 4
    })

    additionalPages.forEach((content) => {
      doc.addPage()
      addContinuationHeader(doc, details.name)
      const pageY = sectionTitle(doc, 'Additional Details', 28)
      if (content.trim()) {
        bodyText(doc, content, pageY)
      }
    })

    doc.save(`${(details.name || 'My').trim().replace(/\s+/g, '_')}_Resume.pdf`)
  }

  const fields: Array<{ key: keyof ResumeDetails; label: string; placeholder: string }> = [
    { key: 'name', label: 'Full Name', placeholder: 'Jane Smith' },
    { key: 'title', label: 'Professional Title', placeholder: 'Software Engineer' },
    { key: 'email', label: 'Email', placeholder: 'jane@email.com' },
    { key: 'phone', label: 'Phone', placeholder: '+1 555 123 4567' },
    { key: 'location', label: 'Location', placeholder: 'Austin, TX' },
    { key: 'github', label: 'GitHub', placeholder: 'github.com/janesmith' },
    { key: 'linkedin', label: 'LinkedIn', placeholder: 'linkedin.com/in/janesmith' },
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <span>Dashboard</span><span aria-hidden>/</span><span className="font-medium text-ink">Make me the resume</span>
        </div>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Make Me a Resume</h1>
            <p className="mt-1 max-w-2xl text-sm text-ink-muted">
              Enter your details and download a clean, professional PDF resume.
            </p>
          </div>
          <Button onClick={downloadPdf} disabled={!hasContent}>
            <Download className="h-4 w-4" aria-hidden /> Download PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            icon={<FilePenLine className="h-5 w-5" aria-hidden />}
            title="Resume Details"
            subtitle="Fill in the sections you want to include"
          />
          <CardBody className="space-y-4">
            <div>
              <span className="label-base">Profile Photo</span>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={photoInput}
                  id="profile-photo"
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <Button type="button" variant="outline" onClick={() => photoInput.current?.click()}>
                  <ImagePlus className="h-4 w-4" aria-hidden />
                  {photo ? 'Change photo' : 'Add photo'}
                </Button>
                {photo && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setPhoto(null)
                      setPhotoError(null)
                    }}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                    Remove
                  </Button>
                )}
                <span className="text-xs text-ink-muted">PNG or JPEG, up to 5 MB</span>
              </div>
              {photoError && <p className="mt-1.5 text-xs text-red-600" role="alert">{photoError}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label htmlFor={key} className="label-base">{label}</label>
                  <input
                    id={key}
                    value={details[key]}
                    onChange={(event) => updateField(key, event.target.value)}
                    placeholder={placeholder}
                    className="input-base"
                  />
                </div>
              ))}
            </div>

            {([
              ['summary', 'Professional Summary', 'Write 2-4 sentences about your experience and goals'],
              ['skills', 'Skills', 'JavaScript, React, Python, SQL'],
              ['experience', 'Experience', 'Job Title - Company (2024-Present)\nDescribe your impact and achievements'],
              ['education', 'Education', 'Degree - School (Graduation year)'],
              ['projects', 'Projects', 'Project Name - Technologies\nDescribe what you built and its impact'],
            ] as Array<[keyof ResumeDetails, string, string]>).map(([key, label, placeholder]) => (
              <div key={key}>
                <label htmlFor={key} className="label-base">{label}</label>
                <textarea
                  id={key}
                  rows={key === 'summary' ? 3 : 5}
                  value={details[key]}
                  onChange={(event) => updateField(key, event.target.value)}
                  placeholder={placeholder}
                  className="input-base resize-y"
                />
              </div>
            ))}

            <div className="border-t border-slate-100 pt-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-ink">Additional Pages</h3>
                  <p className="text-xs text-ink-muted">Add more room for details in your resume.</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAdditionalPages((current) => [...current, ''])}
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  Add another page
                </Button>
              </div>
              {additionalPages.map((content, index) => (
                <div key={index} className="mb-4 last:mb-0">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor={`additional-page-${index}`} className="label-base mb-0">
                      Page {index + 2} content
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setAdditionalPages((current) => current.filter((_, pageIndex) => pageIndex !== index))}
                      aria-label={`Remove page ${index + 2}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                      Remove page
                    </Button>
                  </div>
                  <textarea
                    id={`additional-page-${index}`}
                    rows={8}
                    value={content}
                    onChange={(event) => updateAdditionalPage(index, event.target.value)}
                    placeholder="Add certifications, volunteer work, publications, or any other resume details"
                    className="input-base resize-y"
                  />
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card className="lg:sticky lg:top-6 lg:h-fit">
          <CardHeader title="Live Preview" subtitle="Your PDF uses this layout" />
          <CardBody className="space-y-5">
            <div className="mx-auto min-h-[620px] max-w-[480px] bg-white px-8 py-8 shadow-lg ring-1 ring-slate-200">
              <div className="-mx-8 -mt-8 mb-7 flex items-center justify-between gap-4 bg-primary-600 px-8 pb-6 pt-7 text-white">
                <div className="min-w-0 flex-1">
                  <h2 className="break-words text-2xl font-bold">{details.name || 'Your Name'}</h2>
                  <p className="mt-1 break-words text-sm text-indigo-100">{details.title || 'Professional Title'}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-indigo-100">
                    {details.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3 shrink-0" />{details.email}</span>}
                    {details.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3 shrink-0" />{details.phone}</span>}
                    {details.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3 shrink-0" />{details.location}</span>}
                    {details.github && <span className="flex items-center gap-1 break-words"><Code2 className="h-3 w-3 shrink-0" />{details.github}</span>}
                    {details.linkedin && <span className="flex items-center gap-1 break-words"><BriefcaseBusiness className="h-3 w-3 shrink-0" />{details.linkedin}</span>}
                  </div>
                </div>
                {photo && (
                  <img
                    src={photo}
                    alt={`${details.name || 'Resume'} profile`}
                    className="h-20 w-20 shrink-0 rounded-lg border-2 border-white/80 object-cover shadow"
                  />
                )}
              </div>

              {([
                ['summary', 'Professional Summary'],
                ['skills', 'Skills'],
                ['experience', 'Experience'],
                ['education', 'Education'],
                ['projects', 'Projects'],
              ] as Array<[keyof ResumeDetails, string]>).map(([key, label]) => details[key].trim() && (
                <section key={key} className="mb-5">
                  <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-primary-700">
                    {label}
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{details[key]}</p>
                </section>
              ))}
            </div>
            {additionalPages.map((content, index) => (
              <div
                key={index}
                className="mx-auto min-h-[620px] max-w-[480px] bg-white px-8 py-8 shadow-lg ring-1 ring-slate-200"
              >
                <div className="-mx-8 -mt-8 mb-7 bg-primary-600 px-8 py-4 text-sm font-semibold text-white">
                  {details.name || 'Your Name'} <span className="font-normal text-indigo-100">- Continued</span>
                </div>
                <section>
                  <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-primary-700">
                    Additional Details
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                    {content || 'Your additional resume details will appear here.'}
                  </p>
                </section>
                <p className="mt-6 text-right text-xs text-ink-muted">Page {index + 2}</p>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
