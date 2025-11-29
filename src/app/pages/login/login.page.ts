import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoadingController, AlertController } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';
import { IntuneService } from '../../services/intune.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss']
})
export class LoginPage implements OnInit {
  isIntuneManaged = false;

  constructor(
    private authService: AuthService,
    private intuneService: IntuneService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController
  ) {}

  async ngOnInit() {
    // Check if user is already logged in
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/storage-accounts']);
    }

    // Check Intune status
    this.isIntuneManaged = this.intuneService.isIntuneManaged();
  }

  async login() {
    const loading = await this.loadingCtrl.create({
      message: 'Signing in...'
    });
    await loading.present();

    try {
      const result = await this.authService.login();
      
      if (result && result.account) {
        // Enroll with Intune if available
        if (this.isIntuneManaged) {
          await this.intuneService.enrollUser(result.account.username);
        }
        
        await loading.dismiss();
        this.router.navigate(['/storage-accounts']);
      } else {
        await loading.dismiss();
        this.showError('Login failed. Please try again.');
      }
    } catch (error: any) {
      await loading.dismiss();
      console.error('Login error:', error);
      this.showError(error.message || 'An error occurred during login.');
    }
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
