import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadChildren: () => import('./pages/login/login.module').then(m => m.LoginPageModule)
  },
  {
    path: 'storage-accounts',
    loadChildren: () => import('./pages/storage-accounts/storage-accounts.module').then(m => m.StorageAccountsPageModule)
  },
  {
    path: 'containers/:accountName',
    loadChildren: () => import('./pages/containers/containers.module').then(m => m.ContainersPageModule)
  },
  {
    path: 'blobs/:accountName/:containerName',
    loadChildren: () => import('./pages/blobs/blobs.module').then(m => m.BlobsPageModule)
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
