import { authenticatedFetch, getTikTokToken, getUserFromStorage } from "@/lib/authUtils";

// Utility to fetch connected TikTok accounts and selected account
export async function fetchConnectedAccounts(baseUrl: string, jwtToken: string, userRaw: string) {
  try {
    const tokenUser = userRaw ? JSON.parse(userRaw) : {}
    const response = await authenticatedFetch(`${baseUrl}/get-all-accounts/`, {
      method: "POST",
      body: JSON.stringify({ email: tokenUser?.user?.email }),
    })

    if (!response.ok) {
      throw new Error("Failed to fetch TikTok accounts")
    }

    const data = await response.json()
    const accounts = Array.isArray(data.accounts) ? data.accounts : []
    let selectedAccount = "no-account"
    if (tokenUser?.user?.selected_tiktok_account) {
      selectedAccount = tokenUser.user.selected_tiktok_account.toString()
    } else if (accounts.length > 0) {
      selectedAccount = accounts[0].id.toString()
    }
    return { accounts, selectedAccount }
  } catch (error) {
    console.error("Error fetching connected accounts:", error)
    return { accounts: [], selectedAccount: "no-account" }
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
    
    // Use the new TikTok authentication system
    const accessToken = await getTikTokToken(selectedAccountId.toString())
    return accessToken
  } catch (error) {
    console.error("Error getting selected account access token:", error)
    return null
  }
}

// Enhanced utility to get TikTok token with automatic refresh
export async function getTikTokTokenWithRefresh(accountId?: string): Promise<string | null> {
  try {
    return await getTikTokToken(accountId)
  } catch (error) {
    console.error("Error getting TikTok token with refresh:", error)
    return null
  }
}

// Utility to validate TikTok token and refresh if needed
export async function validateAndRefreshTikTokToken(accountId?: string): Promise<boolean> {
  try {
    const token = await getTikTokToken(accountId)
    return !!token
  } catch (error) {
    console.error("Error validating TikTok token:", error)
    return false
  }
}

// Utility to make TikTok API requests with automatic token handling
export async function makeTikTokApiRequest(
  url: string,
  options: RequestInit = {},
  accountId?: string
): Promise<Response> {
  try {
    const { authenticatedTikTokRequest } = await import("@/lib/authUtils")
    return await authenticatedTikTokRequest(url, options, accountId)
  } catch (error) {
    console.error("Error making TikTok API request:", error)
    throw error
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