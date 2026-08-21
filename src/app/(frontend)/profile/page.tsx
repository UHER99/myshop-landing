import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/frontend-component/lib/auth-server'
import ProfileForm from '@/frontend-component/features/profile/components/ProfileForm'

export const dynamic = 'force-dynamic'

export default async function ProfilePage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-2xl mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          Account Settings
        </h1>
        <p className="mt-2 text-base text-text-secondary">
          Manage your personal details, avatar, and security settings.
        </p>
      </div>

      <ProfileForm user={user} />
    </div>
  )
}
