import { Injectable } from '@angular/core';
import { BlobServiceClient, ContainerClient, BlobItem } from '@azure/storage-blob';
import { AuthService } from './auth.service';

export interface StorageAccount {
  name: string;
  url: string;
}

export interface Container {
  name: string;
  url: string;
  lastModified?: Date;
}

export interface Blob {
  name: string;
  url: string;
  size: number;
  lastModified?: Date;
  contentType?: string;
}

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private blobServiceClient?: BlobServiceClient;
  
  constructor(private authService: AuthService) {}

  async initializeStorageClient(accountName: string): Promise<void> {
    try {
      const token = await this.authService.getAccessToken([
        'https://storage.azure.com/user_impersonation'
      ]);
      
      const accountUrl = `https://${accountName}.blob.core.windows.net`;
      
      // Create BlobServiceClient with token credential
      this.blobServiceClient = new BlobServiceClient(
        accountUrl,
        {
          getToken: async () => {
            const newToken = await this.authService.getAccessToken([
              'https://storage.azure.com/user_impersonation'
            ]);
            return {
              token: newToken,
              expiresOnTimestamp: Date.now() + 3600000 // 1 hour
            };
          }
        } as any
      );
      
      console.log('Storage client initialized for account:', accountName);
    } catch (error) {
      console.error('Error initializing storage client:', error);
      throw error;
    }
  }

  async listContainers(): Promise<Container[]> {
    if (!this.blobServiceClient) {
      throw new Error('Storage client not initialized. Call initializeStorageClient first.');
    }

    const containers: Container[] = [];
    
    try {
      for await (const container of this.blobServiceClient.listContainers()) {
        containers.push({
          name: container.name,
          url: `${this.blobServiceClient.url}/${container.name}`,
          lastModified: container.properties.lastModified
        });
      }
      return containers;
    } catch (error) {
      console.error('Error listing containers:', error);
      throw error;
    }
  }

  async listBlobs(containerName: string): Promise<Blob[]> {
    if (!this.blobServiceClient) {
      throw new Error('Storage client not initialized. Call initializeStorageClient first.');
    }

    const blobs: Blob[] = [];
    const containerClient = this.blobServiceClient.getContainerClient(containerName);

    try {
      for await (const blob of containerClient.listBlobsFlat()) {
        blobs.push({
          name: blob.name,
          url: `${containerClient.url}/${blob.name}`,
          size: blob.properties.contentLength || 0,
          lastModified: blob.properties.lastModified,
          contentType: blob.properties.contentType
        });
      }
      return blobs;
    } catch (error) {
      console.error('Error listing blobs:', error);
      throw error;
    }
  }

  async downloadBlob(containerName: string, blobName: string): Promise<Blob> {
    if (!this.blobServiceClient) {
      throw new Error('Storage client not initialized.');
    }

    const containerClient = this.blobServiceClient.getContainerClient(containerName);
    const blobClient = containerClient.getBlobClient(blobName);
    
    try {
      const downloadResponse = await blobClient.download();
      const blob = await downloadResponse.blobBody;
      
      if (!blob) {
        throw new Error('Failed to download blob content');
      }

      return blob;
    } catch (error) {
      console.error('Error downloading blob:', error);
      throw error;
    }
  }

  async getBlobUrl(containerName: string, blobName: string): Promise<string> {
    if (!this.blobServiceClient) {
      throw new Error('Storage client not initialized.');
    }

    const containerClient = this.blobServiceClient.getContainerClient(containerName);
    const blobClient = containerClient.getBlobClient(blobName);
    
    return blobClient.url;
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }
}
