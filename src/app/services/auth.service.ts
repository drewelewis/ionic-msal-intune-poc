import { Injectable } from '@angular/core';
import { 
  PublicClientApplication, 
  InteractionType, 
  AccountInfo,
  AuthenticationResult,
  IPublicClientApplication 
} from '@azure/msal-browser';
import { BehaviorSubject, Observable, from } from 'rxjs';
import { environment } from '@env/environment';
import { Platform } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private msalInstance!: IPublicClientApplication;
  private accountSubject = new BehaviorSubject<AccountInfo | null>(null);
  public account$ = this.accountSubject.asObservable();
  
  constructor(private platform: Platform) {
    this.initializeMsal();
  }

  private async initializeMsal(): Promise<void> {
    this.msalInstance = new PublicClientApplication({
      auth: {
        clientId: environment.msalConfig.auth.clientId,
        authority: environment.msalConfig.auth.authority,
        redirectUri: this.platform.is('capacitor') 
          ? environment.msalConfig.auth.redirectUri 
          : window.location.origin,
        postLogoutRedirectUri: this.platform.is('capacitor')
          ? environment.msalConfig.auth.postLogoutRedirectUri
          : window.location.origin
      },
      cache: {
        cacheLocation: 'localStorage',
        storeAuthStateInCookie: false
      }
    });

    await this.msalInstance.initialize();
    await this.msalInstance.handleRedirectPromise();
    
    const accounts = this.msalInstance.getAllAccounts();
    if (accounts.length > 0) {
      this.msalInstance.setActiveAccount(accounts[0]);
      this.accountSubject.next(accounts[0]);
    }
  }

  async login(): Promise<AuthenticationResult | null> {
    try {
      const loginRequest = {
        scopes: environment.apiConfig.scopes
      };

      const result = await this.msalInstance.loginPopup(loginRequest);
      
      if (result) {
        this.msalInstance.setActiveAccount(result.account);
        this.accountSubject.next(result.account);
        return result;
      }
      return null;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      const account = this.msalInstance.getActiveAccount();
      if (account) {
        await this.msalInstance.logoutPopup({
          account: account
        });
      }
      this.accountSubject.next(null);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }

  async getAccessToken(scopes: string[] = environment.apiConfig.scopes): Promise<string> {
    const account = this.msalInstance.getActiveAccount();
    
    if (!account) {
      throw new Error('No active account. Please login first.');
    }

    try {
      const response = await this.msalInstance.acquireTokenSilent({
        scopes: scopes,
        account: account
      });
      return response.accessToken;
    } catch (error) {
      console.log('Silent token acquisition failed, trying interactive', error);
      const response = await this.msalInstance.acquireTokenPopup({
        scopes: scopes
      });
      return response.accessToken;
    }
  }

  isAuthenticated(): boolean {
    const account = this.msalInstance?.getActiveAccount();
    return account !== null && account !== undefined;
  }

  getAccount(): AccountInfo | null {
    return this.msalInstance?.getActiveAccount() || null;
  }
}
