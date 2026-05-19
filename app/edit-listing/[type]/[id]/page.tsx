'use client'

import EditListing from '@/app/pages/EditListing'

export const dynamic = 'force-dynamic'

export default function Page({
  params,
}: {
  params: { type: string; id: string }
}) {
  return <EditListing />
}
