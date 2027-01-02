/*
Stores relating to organisation and access.

 - org name (across whole app) [done]
 - whether the current user is the owner or not (across whole app) [done]
 - member list (only on manage access page) [done]
 - pending invitation (create special page) [done]

 */

import { derived } from 'svelte/store'
import { swr } from '@svelte-drama/swr'
import { readableSwrOptions } from '../swr.js'
import { user } from './user.js'
import type { OrgMemberStatus } from '../../../../fs-shared/OrgMemberStatus.js'

function createOrgMembersStore() {
  const key = '/api/user/org/member/members'
  const {
    data: { subscribe },
    error,
    refresh,
    update,
    processing,
  } = swr<Record<string, OrgMemberStatus> | null>(key, readableSwrOptions)

  return { subscribe, processing, refresh }
}

export const orgMembers = createOrgMembersStore()

function createOrgSubscriptionStore() {
  const key = '/api/user/org/member/owner/subscription'
  const { data, refresh, processing } = swr(key, readableSwrOptions)

  // Subscribing to the swr store calls the endpoint, which rejects anyone who isn't an owner, so only subscribe for them.
  const { subscribe } = derived<typeof user, any>(user, (u, set) => {
    if (u?.owner && u.orgPlan) return data.subscribe(set)
    set(undefined)
  })

  return { subscribe, processing, refresh }
}

export const orgSubscription = createOrgSubscriptionStore()
