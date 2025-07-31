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

// Utility to get the selected account's access token for video publishing
export async function getSelectedAccountAccessToken(baseUrl: string, jwtToken: string, userRaw: string) {
  try {
    const tokenUser = userRaw ? JSON.parse(userRaw) : {}
    const selectedAccountId = tokenUser?.user?.selected_tiktok_account
    
    if (!selectedAccountId) {
      console.warn("No selected TikTok account found")
      return null
    }
    
    const res = await fetch(`${baseUrl}/get-account-access-token/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwtToken}`,
      },
      body: JSON.stringify({ 
        email: tokenUser?.user?.email,
        account_id: selectedAccountId 
      }),
    })
    
    if (!res.ok) {
      console.error("Failed to get account access token")
      return null
    }
    
    const data = await res.json()
    return data.access_token || null
  } catch (error) {
    console.error("Error getting selected account access token:", error)
    return null
  }
}

export type TikTokAccount = {
  id: string | number
  username: string
  avatar_url?: string
  access_token?: string
  refresh_token?: string
  account?: string
} 