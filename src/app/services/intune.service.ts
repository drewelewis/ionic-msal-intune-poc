import { Injectable } from '@angular/core';
import { Platform } from '@ionic/angular';

declare var cordova: any;

export interface IntuneAppConfig {
  enrollmentId?: string;
  isManaged: boolean;
  appProtectionEnabled: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class IntuneService {
  private intunePlugin: any;
  private isInitialized = false;

  constructor(private platform: Platform) {
    this.platform.ready().then(() => {
      if (this.platform.is('cordova')) {
        this.initializeIntune();
      }
    });
  }

  private async initializeIntune(): Promise<void> {
    try {
      if (typeof cordova !== 'undefined' && cordova.plugins && cordova.plugins.IntuneMAM) {
        this.intunePlugin = cordova.plugins.IntuneMAM;
        this.isInitialized = true;
        console.log('Intune MAM SDK initialized successfully');
      } else {
        console.warn('Intune MAM plugin not available');
      }
    } catch (error) {
      console.error('Error initializing Intune MAM SDK:', error);
    }
  }

  async enrollUser(upn: string): Promise<void> {
    if (!this.isInitialized || !this.intunePlugin) {
      console.warn('Intune SDK not initialized');
      return;
    }

    return new Promise((resolve, reject) => {
      this.intunePlugin.registerAndEnrollAccount(
        upn,
        () => {
          console.log('Successfully enrolled with Intune');
          resolve();
        },
        (error: any) => {
          console.error('Intune enrollment error:', error);
          reject(error);
        }
      );
    });
  }

  async getAppConfig(): Promise<IntuneAppConfig> {
    if (!this.isInitialized || !this.intunePlugin) {
      return {
        isManaged: false,
        appProtectionEnabled: false
      };
    }

    return new Promise((resolve, reject) => {
      this.intunePlugin.getAppConfig(
        (config: any) => {
          resolve({
            enrollmentId: config.enrollmentId,
            isManaged: config.isManaged || false,
            appProtectionEnabled: config.appProtectionEnabled || false
          });
        },
        (error: any) => {
          console.error('Error getting Intune config:', error);
          reject(error);
        }
      );
    });
  }

  async deEnrollUser(): Promise<void> {
    if (!this.isInitialized || !this.intunePlugin) {
      console.warn('Intune SDK not initialized');
      return;
    }

    return new Promise((resolve, reject) => {
      this.intunePlugin.deRegisterAndUnenrollAccount(
        () => {
          console.log('Successfully de-enrolled from Intune');
          resolve();
        },
        (error: any) => {
          console.error('Intune de-enrollment error:', error);
          reject(error);
        }
      );
    });
  }

  isIntuneManaged(): boolean {
    return this.isInitialized && this.intunePlugin !== null;
  }

  async setClipboardContent(content: string, canPaste: boolean = true): Promise<void> {
    if (!this.isInitialized || !this.intunePlugin) {
      // Fallback to regular clipboard if Intune not available
      return;
    }

    return new Promise((resolve, reject) => {
      this.intunePlugin.setClipboardData(
        content,
        canPaste,
        () => resolve(),
        (error: any) => reject(error)
      );
    });
  }
}
