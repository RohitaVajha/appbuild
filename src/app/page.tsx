import { redirect } from 'next/navigation'

export default function Home() {
  // The proxy sends unauthenticated visitors to /login before this runs.
  redirect('/wardrobe')
}
