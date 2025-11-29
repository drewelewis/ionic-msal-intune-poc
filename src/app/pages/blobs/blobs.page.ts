import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LoadingController, AlertController } from '@ionic/angular';
import { StorageService, Blob } from '../../services/storage.service';

@Component({
  selector: 'app-blobs',
  templateUrl: './blobs.page.html',
  styleUrls: ['./blobs.page.scss']
})
export class BlobsPage implements OnInit {
  accountName = '';
  containerName = '';
  blobs: Blob[] = [];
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
    this.containerName = this.route.snapshot.paramMap.get('containerName') || '';
    
    if (this.accountName && this.containerName) {
      await this.loadBlobs();
    }
  }

  async loadBlobs() {
    const loading = await this.loadingCtrl.create({
      message: 'Loading blobs...'
    });
    await loading.present();
    this.isLoading = true;

    try {
      this.blobs = await this.storageService.listBlobs(this.containerName);
      await loading.dismiss();
    } catch (error: any) {
      await loading.dismiss();
      console.error('Error loading blobs:', error);
      this.showError(error.message || 'Failed to load blobs');
    } finally {
      this.isLoading = false;
    }
  }

  async refreshBlobs(event: any) {
    try {
      this.blobs = await this.storageService.listBlobs(this.containerName);
    } catch (error: any) {
      console.error('Error refreshing blobs:', error);
      this.showError(error.message || 'Failed to refresh blobs');
    } finally {
      event.target.complete();
    }
  }

  async viewBlobDetails(blob: Blob) {
    const alert = await this.alertCtrl.create({
      header: blob.name,
      message: `
        <strong>Size:</strong> ${this.storageService.formatFileSize(blob.size)}<br>
        <strong>Type:</strong> ${blob.contentType || 'Unknown'}<br>
        <strong>Modified:</strong> ${blob.lastModified ? new Date(blob.lastModified).toLocaleString() : 'Unknown'}<br>
        <strong>URL:</strong> ${blob.url}
      `,
      buttons: [
        {
          text: 'Close',
          role: 'cancel'
        },
        {
          text: 'Copy URL',
          handler: () => {
            this.copyToClipboard(blob.url);
          }
        }
      ]
    });
    await alert.present();
  }

  async copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      const toast = await this.alertCtrl.create({
        message: 'URL copied to clipboard',
        duration: 2000,
        position: 'bottom'
      });
      await toast.present();
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  }

  goBack() {
    this.router.navigate(['/containers', this.accountName]);
  }

  formatFileSize(bytes: number): string {
    return this.storageService.formatFileSize(bytes);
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
