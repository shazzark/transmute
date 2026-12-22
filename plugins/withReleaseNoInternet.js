/**
 * Release builds declare no network permission. (TR-13)
 *
 * Expo's bare template declares `android.permission.INTERNET` in the main
 * manifest, which every variant inherits, and the development client genuinely
 * needs it to reach Metro. Transmute's promise is that a conversion never touches
 * the network, so this plugin writes a release-only manifest whose
 * `tools:node="remove"` drops the permission during the release merge. Debug
 * builds keep it, so `npm run android` and the phone verification workflow still
 * work.
 *
 * Nothing in the app performs a request: the engine, the document picker, the
 * file system, and the media library all operate on local files, and
 * `expo.modules.updates.ENABLED` is false.
 */
const fs = require('node:fs');
const path = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

const RELEASE_MANIFEST = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Metro and the development overlay are debug-only. Notifications are local. -->
    <uses-permission android:name="android.permission.INTERNET" tools:node="remove" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" tools:node="remove" />
    <uses-permission android:name="com.google.android.c2dm.permission.RECEIVE" tools:node="remove" />
    <application android:dataExtractionRules="@xml/transmute_backup_rules">
        <receiver android:name="com.google.firebase.iid.FirebaseInstanceIdReceiver" tools:node="remove" />
        <service android:name="com.google.firebase.messaging.FirebaseMessagingService" tools:node="remove" />
        <service android:name="expo.modules.notifications.service.ExpoFirebaseMessagingService" tools:node="remove" />
    </application>
</manifest>
`;

// Android 12+ device transfers can ignore allowBackup on some devices.
const exclusions = ['root', 'file', 'database', 'sharedpref', 'external',
  'device_root', 'device_file', 'device_database', 'device_sharedpref']
  .map(domain => `<exclude domain="${domain}" path="." />`).join('\n');
const backupRules = `<data-extraction-rules>
    <cloud-backup>${exclusions}</cloud-backup>
    <device-transfer>${exclusions}</device-transfer>
</data-extraction-rules>`;

module.exports = function withReleaseNoInternet(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const releaseDir = path.join(
        config.modRequest.platformProjectRoot,
        'app',
        'src',
        'release',
      );
      fs.mkdirSync(releaseDir, { recursive: true });
      fs.writeFileSync(path.join(releaseDir, 'AndroidManifest.xml'), RELEASE_MANIFEST, 'utf8');
      const xml = path.join(releaseDir, 'res', 'xml');
      fs.mkdirSync(xml, { recursive: true });
      fs.writeFileSync(path.join(xml, 'transmute_backup_rules.xml'), backupRules, 'utf8');
      return config;
    },
  ]);
};
