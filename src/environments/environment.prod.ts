export const environment = {
  production: true,
  msalConfig: {
    auth: {
      clientId: 'YOUR_CLIENT_ID',
      authority: 'https://login.microsoftonline.com/YOUR_TENANT_ID',
      redirectUri: 'msauth://com.yourcompany.intunemsal/callback',
      postLogoutRedirectUri: 'msauth://com.yourcompany.intunemsal/callback'
    }
  },
  apiConfig: {
    scopes: ['https://storage.azure.com/user_impersonation'],
    uri: 'https://storage.azure.com'
  }
};
