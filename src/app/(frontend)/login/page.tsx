import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/frontend-component/lib/auth-server'
import LoginForm from '@/frontend-component/features/auth/components/LoginForm'

export const dynamic = 'force-dynamic'

export default async function LoginPage() {
  const user = await getCurrentUser()

  if (user) {
    redirect('/home')
  }

  return (
    <div className="flex min-h-[calc(100vh-144px)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <LoginForm />
    </div>
  )
}
