'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { updateProfile, updatePassword } from '@/frontend-component/lib/auth-client'
import { Button } from '@/frontend-component/shared/components/atoms/Button'
import type { User, Media } from '@/payload-types'
import {
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  User as UserIcon,
  ChevronDown,
} from 'lucide-react'

interface ProfileFormProps {
  user: User
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Profile info state
  const [name, setName] = useState(user.name || '')
  const [email, setEmail] = useState(user.email || '')
  const [phone, setPhone] = useState(user.phone || '')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(() => {
    const media = typeof user.avatar === 'object' && user.avatar !== null ? (user.avatar as Media) : null
    return media?.url || null
  })

  // Password state
  const [showPasswordSection, setShowPasswordSection] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Status & Feedback state
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)

  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  const handleProfileSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setProfileError(null)
    setProfileSuccess(null)
    setProfileLoading(true)

    try {
      await updateProfile({
        id: user.id,
        name,
        email,
        phone,
        avatarFile,
      })

      setProfileSuccess('Your profile has been successfully updated!')
      setAvatarFile(null)
      router.refresh()
    } catch (err: unknown) {
      if (err instanceof Error) {
        setProfileError(err.message)
      } else {
        setProfileError('Failed to update profile. Please try again.')
      }
    } finally {
      setProfileLoading(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setPasswordError(null)
    setPasswordSuccess(null)

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.')
      return
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.')
      return
    }

    setPasswordLoading(true)

    try {
      await updatePassword(user.id, newPassword)
      setPasswordSuccess('Password updated successfully!')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: unknown) {
      if (err instanceof Error) {
        setPasswordError(err.message)
      } else {
        setPasswordError('Failed to update password. Please try again.')
      }
    } finally {
      setPasswordLoading(false)
    }
  }

  const getInitials = (n: string) => {
    if (!n) return 'U'
    const parts = n.trim().split(' ')
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return n.slice(0, 2).toUpperCase()
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8">
      {/* Profile Card */}
      <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col items-center border-b border-border pb-8">
          {/* Avatar Upload Container */}
          <div className="relative group">
            <div className="relative flex size-24 sm:size-28 items-center justify-center overflow-hidden rounded-full border-2 border-border bg-neutral-100 font-bold text-text-primary text-2xl shadow-inner">
              {previewUrl ? (
                <Image
                  src={previewUrl}
                  alt={name || 'Avatar'}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              ) : (
                <span>{getInitials(name)}</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Change avatar image"
              className="absolute bottom-0 right-0 flex size-9 items-center justify-center rounded-full bg-btn-primary text-text-white shadow-md transition-transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-btn-primary/20"
            >
              <Camera className="size-4" />
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          <h2 className="mt-4 text-xl font-bold tracking-tight text-text-primary">{name || 'User'}</h2>
          <p className="text-sm text-text-secondary">{email}</p>
        </div>

        {/* Feedback Alerts */}
        {profileSuccess && (
          <div className="mt-6 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
            <span>{profileSuccess}</span>
          </div>
        )}

        {profileError && (
          <div className="mt-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            <AlertCircle className="size-5 shrink-0 text-red-500" />
            <span>{profileError}</span>
          </div>
        )}

        {/* Form Fields */}
        <form onSubmit={handleProfileSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-text-primary">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-border px-3.5 py-2.5 text-sm text-text-primary placeholder:text-neutral-500 focus:border-text-primary focus:outline-none focus:ring-1 focus:ring-text-primary"
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-text-primary">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-border px-3.5 py-2.5 text-sm text-text-primary placeholder:text-neutral-500 focus:border-text-primary focus:outline-none focus:ring-1 focus:ring-text-primary"
            />
          </div>

          <div>
            <label htmlFor="profile-phone" className="block text-sm font-medium text-text-primary">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +1 555-123-4567"
              className="mt-1.5 block w-full rounded-lg border border-border px-3.5 py-2.5 text-sm text-text-primary placeholder:text-neutral-500 focus:border-text-primary focus:outline-none focus:ring-1 focus:ring-text-primary"
            />
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              disabled={profileLoading}
              className="w-full sm:w-auto h-10 px-6 font-medium"
            >
              {profileLoading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* Change Password Card / Accordion */}
      <div className="rounded-2xl border border-border bg-white shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setShowPasswordSection((prev) => !prev)}
          className="flex w-full items-center justify-between p-6 sm:p-8 text-left transition-colors hover:bg-neutral-50"
        >
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary-light text-text-primary">
              <Lock className="size-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-text-primary">Change Password</h3>
              <p className="text-xs text-text-secondary">Update your account login password</p>
            </div>
          </div>
          <ChevronDown
            className={`size-5 text-text-secondary transition-transform duration-200 ${
              showPasswordSection ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showPasswordSection && (
          <div className="border-t border-border p-6 sm:p-8 pt-4">
            {passwordSuccess && (
              <div className="mb-4 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
                <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            {passwordError && (
              <div className="mb-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                <AlertCircle className="size-5 shrink-0 text-red-500" />
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="new-password"
                  className="block text-sm font-medium text-text-primary"
                >
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-border px-3.5 py-2.5 text-sm text-text-primary placeholder:text-neutral-500 focus:border-text-primary focus:outline-none focus:ring-1 focus:ring-text-primary"
                  placeholder="At least 6 characters"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="block text-sm font-medium text-text-primary"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-new-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-border px-3.5 py-2.5 text-sm text-text-primary placeholder:text-neutral-500 focus:border-text-primary focus:outline-none focus:ring-1 focus:ring-text-primary"
                  placeholder="Repeat new password"
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={passwordLoading}
                  className="w-full sm:w-auto h-10 px-6 font-medium"
                >
                  {passwordLoading ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    'Update Password'
                  )}
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
