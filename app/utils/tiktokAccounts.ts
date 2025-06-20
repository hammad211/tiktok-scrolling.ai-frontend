// Utility to fetch connected TikTok accounts and selected account
export async function fetchConnectedAccounts(baseUrl: string, jwtToken: string, userRaw: string) {
  const tokenUser = userRaw ? JSON.parse(userRaw) : {}
  const res = await fetch(`${baseUrl}/get-all-accounts/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${jwtToken}`,
    },
    body: JSON.stringify({ email: tokenUser?.user?.email }),
  })
  if (!res.ok) throw new Error("Failed to fetch TikTok accounts")
  const data = await res.json()
  const accounts = Array.isArray(data.accounts) ? data.accounts : []
  let selectedAccount = "no-account"
  if (tokenUser?.user?.selected_tiktok_account) {
    selectedAccount = tokenUser.user.selected_tiktok_account.toString()
  } else if (accounts.length > 0) {
    selectedAccount = accounts[0].id.toString()
  }
  return { accounts, selectedAccount }
}

export type TikTokAccount = {
  id: string | number
  username: string
  avatar_url?: string
  access_token?: string
  refresh_token?: string
  account?: string
} 