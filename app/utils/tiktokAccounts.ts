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

// Utility to refresh TikTok access token
export async function refreshTikTokToken(refreshToken: string, clientKey: string, clientSecret: string, redirectUri: string) {
  try {
    const response = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Cache-Control": "no-cache",
      },
      body: new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        redirect_uri: redirectUri,
      }),
    })

    const result = await response.json()
    
    if (result.access_token) {
      // Store new tokens
      localStorage.setItem("tiktok_access_token", result.access_token)
      if (result.refresh_token) {
        localStorage.setItem("tiktok_refresh_token", result.refresh_token)
      }
      return result
    } else {
      throw new Error("Failed to refresh token")
    }
  } catch (error) {
    console.error("Error refreshing TikTok token:", error)
    throw error
  }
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