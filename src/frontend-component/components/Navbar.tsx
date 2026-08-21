import { getCurrentUser } from '@/frontend-component/lib/auth-server'
import NavbarClient from '@/frontend-component/components/NavbarClient'

export default async function Navbar() {
  const user = await getCurrentUser()

  return <NavbarClient user={user} />
}
