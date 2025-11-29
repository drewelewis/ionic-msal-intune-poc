import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LoadingController, AlertController } from '@ionic/angular';
import { StorageService, Container } from '../../services/storage.service';

@Component({
  selector: 'app-containers',
  templateUrl: './containers.page.html',
  styleUrls: ['./containers.page.scss']
})
export class ContainersPage implements OnInit {
  accountName = '';
  containers: Container[] = [];
  isLoading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private storageService: StorageService,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController
  ) {}

  async ngOnInit() {
    this.accountName = this.route.snapshot.paramMap.get('accountName') || '';
    if (this.accountName) {
      await this.loadContainers();
    }
  }

  async loadContainers() {
    const loading = await this.loadingCtrl.create({
      message: 'Loading containers...'
    });
    await loading.present();
    this.isLoading = true;

    try {
      this.containers = await this.storageService.listContainers();
      await loading.dismiss();
    } catch (error: any) {
      await loading.dismiss();
      console.error('Error loading containers:', error);
      this.showError(error.message || 'Failed to load containers');
    } finally {
      this.isLoading = false;
    }
  }

  async refreshContainers(event: any) {
    try {
      this.containers = await this.storageService.listContainers();
    } catch (error: any) {
      console.error('Error refreshing containers:', error);
      this.showError(error.message || 'Failed to refresh containers');
    } finally {
      event.target.complete();
    }
  }

  openContainer(container: Container) {
    this.router.navigate(['/blobs', this.accountName, container.name]);
  }

  goBack() {
    this.router.navigate(['/storage-accounts']);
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
