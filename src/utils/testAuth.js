/**
 * Test authentication utilities
 * This is for development/testing purposes only
 */

export const setTestToken = () => {
  // This is the token for the testuser account
  const testToken = '700430c2ca3790a3ca19b619ae4c367087ce7fde'
  localStorage.setItem('auth_token', testToken)
  console.log('Test token set:', testToken)
  return testToken
}

export const clearTestToken = () => {
  localStorage.removeItem('auth_token')
  console.log('Test token cleared')
}

export const getStoredToken = () => {
  return localStorage.getItem('auth_token')
}

export const testApiCall = async () => {
  const token = getStoredToken()
  if (!token) {
    console.error('No token available')
    return null
  }

  try {
    const response = await fetch('http://localhost:8000/api/meal-plans/', {
      headers: {
        'Authorization': `Token ${token}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    console.log('API test successful:', data)
    return data
  } catch (error) {
    console.error('API test failed:', error)
    throw error
  }
}
