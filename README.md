# Ionic MSAL Intune POC - Azure Storage Browser

A proof-of-concept Ionic Angular application that demonstrates integration with Microsoft Authentication Library (MSAL), Intune SDK, and Azure Storage for browsing storage accounts, containers, and blobs.

## Features

- ✅ **MSAL Authentication**: Secure authentication using Azure AD
- ✅ **Intune SDK Integration**: App protection policies and management
- ✅ **Azure Storage Browser**: Browse storage accounts, containers, and blobs
- ✅ **Cross-platform**: Build for iOS and Android using Capacitor
- ✅ **Modern UI**: Built with Ionic Framework 7 and Angular 17

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js 18+ and npm
- Ionic CLI: `npm install -g @ionic/cli`
- Capacitor CLI: `npm install -g @capacitor/cli`
- Android Studio (for Android development)
- Xcode (for iOS development on macOS)

## Azure Setup

### 1. Register an App in Azure AD

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to **Azure Active Directory** > **App registrations**
3. Click **New registration**
4. Configure:
   - **Name**: Ionic MSAL Intune Storage
   - **Supported account types**: Select appropriate option
   - **Redirect URI**: Add the following:
     - Platform: `Mobile and desktop applications`
     - URI: `msauth://com.yourcompany.intunemsal/callback`
5. After creation, note the **Application (client) ID** and **Directory (tenant) ID**

### 2. Configure API Permissions

1. In your app registration, go to **API permissions**
2. Add permission: `Azure Storage` > `user_impersonation`
3. Grant admin consent if required

### 3. Configure Authentication

1. Go to **Authentication** in your app registration
2. Under **Advanced settings**, enable:
   - Allow public client flows: **Yes**

### 4. Intune SDK Integration

The Intune SDK must be integrated at the native platform level. The `IntuneService` in this app provides the TypeScript/JavaScript bridge.

#### Android Integration

1. **Build the Capacitor Android app first:**
   ```bash
   ionic build
   npx cap add android
   npx cap sync android
   ```

2. **Download Intune SDK:**
   - Get the [Intune App SDK for Android](https://github.com/msintuneappsdk/ms-intune-app-sdk-android/releases)
   - Download the latest `Microsoft.Intune.MAM.SDK.aar` file

3. **Add SDK to Android project:**
   ```bash
   # Copy the AAR file to your Android libs folder
   mkdir android/app/libs
   # Place Microsoft.Intune.MAM.SDK.aar in android/app/libs/
   ```

4. **Configure `android/app/build.gradle`:**
   ```gradle
   dependencies {
       // Add this line
       implementation files('libs/Microsoft.Intune.MAM.SDK.aar')
       
       // Existing dependencies...
   }
   ```

5. **Update AndroidManifest.xml (`android/app/src/main/AndroidManifest.xml`):**
   ```xml
   <application
       android:name="com.microsoft.intune.mam.client.app.MAMApplication"
       ...>
       
       <!-- Add Intune MAM receiver -->
       <receiver
           android:name="com.microsoft.intune.mam.client.app.MAMNotificationReceiver"
           android:exported="true">
           <intent-filter>
               <action android:name="com.microsoft.intune.mam.REFRESH_POLICY" />
           </intent-filter>
       </receiver>
   </application>
   ```

6. **Register your app in Microsoft Endpoint Manager:**
   - Go to [Microsoft Endpoint Manager admin center](https://endpoint.microsoft.com)
   - Navigate to **Apps** > **All apps** > **Add**
   - Select app type: **Android app (APK)**
   - Upload your APK and configure app protection policies

7. **Create Capacitor Plugin for Intune (bridge):**

   Create `android/app/src/main/java/com/yourcompany/intunemsal/IntunePlugin.java`:
   ```java
   package com.yourcompany.intunemsal;

   import com.getcapacitor.Plugin;
   import com.getcapacitor.PluginCall;
   import com.getcapacitor.PluginMethod;
   import com.getcapacitor.annotation.CapacitorPlugin;
   import com.microsoft.intune.mam.client.app.MAMComponents;
   import com.microsoft.intune.mam.policy.MAMEnrollmentManager;
   import com.microsoft.intune.mam.policy.MAMUserInfo;

   @CapacitorPlugin(name = "IntuneMAM")
   public class IntunePlugin extends Plugin {

       @PluginMethod
       public void registerAndEnrollAccount(PluginCall call) {
           String upn = call.getString("upn");
           MAMEnrollmentManager mgr = MAMComponents.get(MAMEnrollmentManager.class);
           mgr.registerAccountForMAM(upn, null, null);
           call.resolve();
       }

       @PluginMethod
       public void getAppConfig(PluginCall call) {
           MAMUserInfo userInfo = MAMComponents.get(MAMUserInfo.class);
           boolean isManaged = userInfo != null && userInfo.getPrimaryUser() != null;
           
           JSObject result = new JSObject();
           result.put("isManaged", isManaged);
           result.put("appProtectionEnabled", isManaged);
           call.resolve(result);
       }

       @PluginMethod
       public void deRegisterAndUnenrollAccount(PluginCall call) {
           MAMEnrollmentManager mgr = MAMComponents.get(MAMEnrollmentManager.class);
           mgr.unregisterAccountForMAM(null);
           call.resolve();
       }
   }
   ```

   Register the plugin in `android/app/src/main/java/com/yourcompany/intunemsal/MainActivity.java`:
   ```java
   import com.yourcompany.intunemsal.IntunePlugin;

   public class MainActivity extends BridgeActivity {
       @Override
       public void onCreate(Bundle savedInstanceState) {
           super.onCreate(savedInstanceState);
           registerPlugin(IntunePlugin.class);
       }
   }
   ```

#### iOS Integration

1. **Build the Capacitor iOS app first:**
   ```bash
   ionic build
   npx cap add ios
   npx cap sync ios
   ```

2. **Download Intune SDK:**
   - Get the [Intune App SDK for iOS](https://github.com/msintuneappsdk/ms-intune-app-sdk-ios/releases)
   - Download the latest `IntuneMAMSwift.xcframework` or `IntuneMAM.framework`

3. **Add SDK to Xcode project:**
   - Open project: `npx cap open ios`
   - In Xcode, select your app target
   - Go to **General** > **Frameworks, Libraries, and Embedded Content**
   - Click **+** and add the downloaded framework
   - Set **Embed & Sign** for the framework

4. **Configure Info.plist:**
   Add to `ios/App/App/Info.plist`:
   ```xml
   <key>IntuneMAMSettings</key>
   <dict>
       <key>ADALClientId</key>
       <string>YOUR_CLIENT_ID</string>
       <key>ADALRedirectUri</key>
       <string>msauth://com.yourcompany.intunemsal/callback</string>
       <key>ADALAuthority</key>
       <string>https://login.microsoftonline.com/common</string>
   </dict>
   ```

5. **Update AppDelegate:**
   
   In `ios/App/App/AppDelegate.swift`, add Intune imports and initialization:
   ```swift
   import IntuneMAMSwift

   @UIApplicationMain
   class AppDelegate: UIResponder, UIApplicationDelegate {
       
       func application(_ application: UIApplication, 
                       didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
           
           // Initialize Intune MAM
           IntuneMAMEnrollmentManager.instance().delegate = self
           
           return true
       }
   }

   extension AppDelegate: IntuneMAMEnrollmentDelegate {
       func enrollmentRequest(with status: IntuneMAMEnrollmentStatus) {
           print("Intune enrollment status: \(status.rawValue)")
       }
   }
   ```

6. **Create Capacitor Plugin for Intune:**

   Create `ios/App/App/IntunePlugin.swift`:
   ```swift
   import Capacitor
   import IntuneMAMSwift

   @objc(IntuneMAMPlugin)
   public class IntuneMAMPlugin: CAPPlugin {
       
       @objc func registerAndEnrollAccount(_ call: CAPPluginCall) {
           guard let upn = call.getString("upn") else {
               call.reject("UPN is required")
               return
           }
           
           IntuneMAMEnrollmentManager.instance().registerAndEnrollAccount(upn)
           call.resolve()
       }
       
       @objc func getAppConfig(_ call: CAPPluginCall) {
           let enrolledAccount = IntuneMAMEnrollmentManager.instance().enrolledAccount()
           let isManaged = enrolledAccount != nil
           
           call.resolve([
               "isManaged": isManaged,
               "appProtectionEnabled": isManaged,
               "enrollmentId": enrolledAccount ?? ""
           ])
       }
       
       @objc func deRegisterAndUnenrollAccount(_ call: CAPPluginCall) {
           IntuneMAMEnrollmentManager.instance().deRegisterAndUnenrollAccount()
           call.resolve()
       }
   }
   ```

   Register in `ios/App/App/Info.plist` under `Capacitor` > `Plugins`:
   ```xml
   <key>IntuneMAM</key>
   <dict>
       <key>PluginClass</key>
       <string>IntuneMAMPlugin</string>
   </dict>
   ```

7. **Register app in Microsoft Endpoint Manager:**
   - Go to [Microsoft Endpoint Manager admin center](https://endpoint.microsoft.com)
   - Navigate to **Apps** > **All apps** > **Add**
   - Select app type: **iOS/iPadOS app**
   - Upload your IPA and configure app protection policies

#### Update IntuneService to use Capacitor plugins

The existing `IntuneService` needs to be updated to use Capacitor's plugin system. Update `src/app/services/intune.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { Platform } from '@ionic/angular';
import { Capacitor, registerPlugin } from '@capacitor/core';

export interface IntuneMAMPlugin {
  registerAndEnrollAccount(options: { upn: string }): Promise<void>;
  getAppConfig(): Promise<IntuneAppConfig>;
  deRegisterAndUnenrollAccount(): Promise<void>;
}

const IntuneMAM = registerPlugin<IntuneMAMPlugin>('IntuneMAM');

// Rest of the service remains the same, but replace cordova calls with:
// IntuneMAM.registerAndEnrollAccount({ upn })
// IntuneMAM.getAppConfig()
// IntuneMAM.deRegisterAndUnenrollAccount()
```

#### Testing Intune Integration

1. **Test enrollment:**
   ```typescript
   // After MSAL login
   await this.intuneService.enrollUser(userEmail);
   ```

2. **Verify in Endpoint Manager:**
   - Check device enrollment status
   - Verify app protection policies are applied
   - Test data protection features (copy/paste, save, etc.)

3. **Test app protection policies:**
   - PIN requirement
   - Conditional access
   - Data encryption
   - Screenshot prevention

#### Common Issues

- **Build errors:** Ensure framework is properly embedded
- **Runtime crashes:** Check that MAMApplication is set correctly
- **No enrollment:** Verify app is registered in Endpoint Manager
- **Policy not applied:** Check user is assigned to app protection policy

## Installation

1. **Clone and install dependencies:**

```bash
cd c:\gitrepos\ionic-msal-intune-poc
npm install
```

2. **Configure environment variables:**

Edit `src/environments/environment.ts` and `src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: false,
  msalConfig: {
    auth: {
      clientId: 'YOUR_CLIENT_ID', // From Azure AD app registration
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
```

3. **Update Capacitor configuration:**

Edit `capacitor.config.ts` and update `appId`:

```typescript
const config: CapacitorConfig = {
  appId: 'com.yourcompany.intunemsal', // Match your Azure AD redirect URI
  appName: 'Intune MSAL Storage',
  // ...
};
```

## Running the App

### Web Browser (Development)

```bash
ionic serve
```

### Android

1. **Build and sync:**

```bash
ionic build
npx cap add android
npx cap sync android
```

2. **Open in Android Studio:**

```bash
npx cap open android
```

3. Configure Android-specific MSAL settings in `android/app/src/main/res/raw/auth_config.json` (create if needed):

```json
{
  "client_id": "YOUR_CLIENT_ID",
  "authorization_user_agent": "DEFAULT",
  "redirect_uri": "msauth://com.yourcompany.intunemsal/callback",
  "broker_redirect_uri_registered": true,
  "authorities": [
    {
      "type": "AAD",
      "audience": {
        "type": "AzureADMyOrg",
        "tenant_id": "YOUR_TENANT_ID"
      }
    }
  ]
}
```

4. Run from Android Studio

### iOS

1. **Build and sync:**

```bash
ionic build
npx cap add ios
npx cap sync ios
```

2. **Open in Xcode:**

```bash
npx cap open ios
```

3. Configure URL schemes in Xcode:
   - Select your project > Info > URL Types
   - Add URL scheme: `msauth.com.yourcompany.intunemsal`

4. Run from Xcode

## Usage

1. **Login**: Launch the app and click "Sign in with Microsoft"
2. **Authenticate**: Complete Azure AD authentication
3. **Enter Storage Account**: Provide your Azure Storage account name
4. **Browse Containers**: View all containers in the storage account
5. **Browse Blobs**: Select a container to view its blobs
6. **View Details**: Click on any blob to see detailed information

## Project Structure

```
src/
├── app/
│   ├── pages/
│   │   ├── login/              # Login page with MSAL
│   │   ├── storage-accounts/   # Storage account connection
│   │   ├── containers/         # Container listing
│   │   └── blobs/              # Blob browsing
│   ├── services/
│   │   ├── auth.service.ts     # MSAL authentication
│   │   ├── intune.service.ts   # Intune SDK wrapper
│   │   └── storage.service.ts  # Azure Storage operations
│   ├── app.module.ts
│   ├── app-routing.module.ts
│   └── app.component.ts
├── environments/
│   ├── environment.ts          # Development config
│   └── environment.prod.ts     # Production config
└── theme/
    └── variables.scss          # Ionic theming
```

## Security Considerations

- **Token Management**: Access tokens are managed by MSAL and stored securely
- **Intune Protection**: When enrolled, the app inherits Intune app protection policies
- **Network Security**: All communication uses HTTPS
- **Permissions**: App requires appropriate Azure Storage permissions

## Troubleshooting

### Authentication Issues

- Verify your Azure AD app registration configuration
- Check redirect URIs match exactly
- Ensure API permissions are granted
- Clear app cache and try again

### Storage Access Issues

- Verify the user has appropriate RBAC roles on the storage account
- Check that the storage account name is correct
- Ensure network connectivity

### Intune Issues

- Verify the Cordova Intune plugin is properly installed
- Check device enrollment status
- Review Intune app protection policies

## Known Limitations

- Blob download functionality requires additional implementation
- Currently supports read-only operations
- Web browser may have limited MSAL functionality (designed for mobile)
- **Intune SDK**: The Intune MAM SDK must be integrated natively per platform. The IntuneService provides a wrapper interface, but native SDK integration is required for production use

## Technologies Used

- **Ionic Framework 7**: Cross-platform UI framework
- **Angular 17**: Application framework
- **Capacitor 5**: Native runtime
- **MSAL Browser 3**: Microsoft Authentication Library
- **Azure Storage SDK**: Blob storage operations
- **Intune MAM SDK**: App protection

## Resources

- [Ionic Documentation](https://ionicframework.com/docs)
- [MSAL.js Documentation](https://github.com/AzureAD/microsoft-authentication-library-for-js)
- [Azure Storage SDK](https://learn.microsoft.com/en-us/javascript/api/overview/azure/storage-blob-readme)
- [Intune App SDK](https://learn.microsoft.com/en-us/mem/intune/developer/app-sdk)

## License

This is a proof-of-concept application for demonstration purposes.

## Contributing

This is a POC project. For production use, additional security, error handling, and features should be implemented.
