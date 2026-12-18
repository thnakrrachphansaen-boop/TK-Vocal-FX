import fs from 'node:fs';

const manifestPath = 'android/app/src/main/AndroidManifest.xml';
if (!fs.existsSync(manifestPath)) {
  throw new Error(`Android manifest not found: ${manifestPath}`);
}

let xml = fs.readFileSync(manifestPath, 'utf8');
const permissions = [
  'android.permission.RECORD_AUDIO',
  'android.permission.MODIFY_AUDIO_SETTINGS'
];
for (const permission of permissions) {
  const declaration = `    <uses-permission android:name="${permission}" />`;
  if (!xml.includes(permission)) {
    xml = xml.replace('<application', `${declaration}\n    <application`);
  }
}
fs.writeFileSync(manifestPath, xml);
console.log('Added microphone and audio-routing permissions.');
