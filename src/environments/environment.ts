export const environment = {
  production: false,
  msalConfig: {
    auth: {
      clientId: 'YOUR_CLIENT_ID', // Azure AD Application (client) ID
      authority: 'https://login.microsoftonline.com/YOUR_TENANT_ID', // Directory (tenant) ID
      redirectUri: 'msauth://com.yourcompany.intunemsal/callback', // For mobile
      postLogoutRedirectUri: 'msauth://com.yourcompany.intunemsal/callback'
    }
  },
  apiConfig: {
    scopes: ['https://storage.azure.com/user_impersonation'],
    uri: 'https://storage.azure.com'
  }
};
