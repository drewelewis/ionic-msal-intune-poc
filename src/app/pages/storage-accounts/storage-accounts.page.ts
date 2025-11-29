import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-storage-accounts',
  templateUrl: './storage-accounts.page.html',
  styleUrls: ['./storage-accounts.page.scss']
})
export class StorageAccountsPage implements OnInit {
  accountName = '';
  userEmail = '';

  constructor(
    private authService: AuthService,
    private storageService: StorageService,
    private router: Router,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController
  ) {}

  async ngOnInit() {
    const account = this.authService.getAccount();
    if (account) {
      this.userEmail = account.username;
    } else {
      this.router.navigate(['/login']);
    }
  }

  async connectToAccount() {
    if (!this.accountName.trim()) {
      this.showError('Please enter a storage account name');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Connecting to storage account...'
    });
    await loading.present();

    try {
      await this.storageService.initializeStorageClient(this.accountName.trim());
      await loading.dismiss();
      this.router.navigate(['/containers', this.accountName.trim()]);
    } catch (error: any) {
      await loading.dismiss();
      console.error('Connection error:', error);
      this.showError(error.message || 'Failed to connect to storage account');
    }
  }

  async logout() {
    const alert = await this.alertCtrl.create({
      header: 'Logout',
      message: 'Are you sure you want to logout?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Logout',
          handler: async () => {
            const loading = await this.loadingCtrl.create({
              message: 'Logging out...'
            });
            await loading.present();

            try {
              await this.authService.logout();
              await loading.dismiss();
              this.router.navigate(['/login']);
            } catch (error) {
              await loading.dismiss();
              console.error('Logout error:', error);
            }
          }
        }
      ]
    });
    await alert.present();
  }

  private async showError(message: string) {
    const alert = await this.alertCtrl.create({
      header: 'Error',
      message: message,
      buttons: ['OK']
    });
    await alert.present();
  }
}
