import type { Metadata } from 'next'
import Tutoring from '@/app/pages/services/Tutoring'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Tutoring & Education Services in Sri Lanka',
  description:
    'Find qualified tutors and education services across Sri Lanka. School subjects, university courses, language classes, and professional skills — all on SLbooking.',
  alternates: {
    canonical: '/services/tutoring',
  },
}

export default function Page() {
  return <Tutoring />
}


