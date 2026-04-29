'use client'

import EditListing from '@/app/pages/EditListing'

export default function Page({
  params,
}: {
  params: { type: string; id: string }
}) {
  return <EditListing />
}
