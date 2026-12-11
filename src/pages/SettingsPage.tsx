import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Database, Info, Lock, Save, ShieldCheck, Trash2, User } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { deleteAccount as deleteAccountRequest, updateProfile } from '../services/authService'
import { Button } from '../components/common/Button'
import { Card, CardBody, CardHeader } from '../components/common/Card'
import { Modal } from '../components/common/Modal'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { initialsOf } from '../utils/formatters'

type Feedback = { kind: 'success' | 'error'; message: string } | null

export default function SettingsPage() {
  const { session, logout, updateUser } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState(session?.user.name ?? '')
  const [email, setEmail] = useState(session?.user.email ?? '')
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [profileFeedback, setProfileFeedback] = useState<Feedback>(null)
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false)
  const [isDeleteAccountConfirmOpen, setIsDeleteAccountConfirmOpen] = useState(false)
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)
  const [deleteFeedback, setDeleteFeedback] = useState<Feedback>(null)

  const feedbackClass = (feedback: Feedback) =>
    feedback
      ? `rounded-lg px-3.5 py-2.5 text-sm ${feedback.kind === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`
      : ''

  const handleSaveProfile = async () => {
    if (!name.trim() || !email.includes('@')) {
      setProfileFeedback({ kind: 'error', message: 'Please provide a valid name and email before saving.' })
      return
    }
    setIsSavingProfile(true)
    setProfileFeedback(null)
    try {
      const user = await updateProfile({ name: name.trim(), email: email.trim() })
      updateUser(user)
      setName(user.name)
      setEmail(user.email)
      setProfileFeedback({ kind: 'success', message: 'Your account profile has been updated.' })
    } catch (error) {
      setProfileFeedback({
        kind: 'error',
        message: error instanceof Error ? error.message : 'Could not update your profile.',
      })
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handleDeleteAccount = async () => {
    setIsDeletingAccount(true)
    setDeleteFeedback(null)
    try {
      await deleteAccountRequest()
      logout(false)
      navigate('/', { replace: true })
    } catch (error) {
      setDeleteFeedback({
        kind: 'error',
        message: error instanceof Error ? error.message : 'Could not delete your account.',
      })
      setIsDeleteAccountConfirmOpen(false)
    } finally {
      setIsDeletingAccount(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          <span>Dashboard</span> <span aria-hidden>/</span> <span className="font-medium text-ink">Settings</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-ink-muted">Manage your account profile and data.</p>
      </div>

      <Card>
        <CardHeader icon={<User className="h-5 w-5" aria-hidden />} title="User Profile" subtitle="Account details shown in the app" />
        <CardBody className="space-y-5">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-600 text-lg font-bold text-white">
              {initialsOf(name || 'Account')}
            </span>
            <div>
              <p className="font-semibold text-ink">{name}</p>
              <p className="text-sm text-ink-muted">{email}</p>
            </div>
          </div>

          {profileFeedback && <div className={feedbackClass(profileFeedback)} role="status">{profileFeedback.message}</div>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="settings-name" className="label-base">Full name</label>
              <input id="settings-name" className="input-base" value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div>
              <label htmlFor="settings-email" className="label-base">Email address</label>
              <input id="settings-email" type="email" className="input-base" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={() => void handleSaveProfile()} isLoading={isSavingProfile}>
              <Save className="h-4 w-4" aria-hidden /> Save changes
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader icon={<ShieldCheck className="h-5 w-5" aria-hidden />} title="Privacy Information" />
        <CardBody className="space-y-3 text-sm leading-relaxed text-ink-muted">
          <p className="flex items-start gap-2.5">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden />
            Passwords are stored as salted, one-way hashes. Sign-in uses a server-issued session token.
          </p>
          <p className="flex items-start gap-2.5">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden />
            Your account profile and resume analyses are stored in the local SQLite database. Analyses are only available to your signed-in account.
          </p>
          <p className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden />
            Resume files are parsed in memory, and extracted text is sent to Google Gemini for analysis. The original file is not retained. Keep the backend on a trusted machine and configure its API key privately.
          </p>
        </CardBody>
      </Card>

      <Card className="border-red-200">
        <CardHeader icon={<Trash2 className="h-5 w-5" aria-hidden />} title="Delete Account" subtitle="Permanently remove your account and saved analyses" className="border-red-100" />
        <CardBody className="space-y-4">
          {deleteFeedback && <div className={feedbackClass(deleteFeedback)} role="alert">{deleteFeedback.message}</div>}
          <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-red-100 bg-red-50/50 p-4 sm:flex-row sm:items-center">
            <p className="text-sm text-ink-muted">This deletes your account and its saved resume analyses from the local database.</p>
            <Button variant="danger" onClick={() => setIsDeleteAccountOpen(true)}>Delete account</Button>
          </div>
        </CardBody>
      </Card>

      <Modal
        isOpen={isDeleteAccountOpen}
        onClose={() => setIsDeleteAccountOpen(false)}
        title="Delete account"
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsDeleteAccountOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={() => setIsDeleteAccountConfirmOpen(true)}>Continue</Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-ink-soft">
          This permanently deletes the signed-in account and all resume analyses saved to it.
        </p>
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteAccountConfirmOpen}
        onClose={() => setIsDeleteAccountConfirmOpen(false)}
        onConfirm={() => void handleDeleteAccount()}
        title="Are you absolutely sure?"
        message="This cannot be undone. Your account and saved analyses will be permanently deleted."
        confirmLabel="Yes, delete my account"
        isDestructive
        isLoading={isDeletingAccount}
      />
    </div>
  )
}
