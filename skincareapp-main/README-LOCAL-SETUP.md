Local setup — apps/web and apps/mobile

Prereqs
- Node.js (recommended >= 18 LTS)
- Git (for cloning) and a package manager (this repo uses `npm`)
- For mobile: Android Studio (AVD) or Expo Go on a device

Quick install (PowerShell)

```powershell
cd apps/web
npm install

cd ../mobile
npm install
```

Quick install (Unix / WSL / macOS)

```bash
cd apps/web
npm install

cd ../mobile
npm install
```

Start (dev)
- Web (in one terminal):

```bash
cd apps/web
npm run dev
```

- Mobile (in another terminal):

```bash
cd apps/mobile
npx expo start
```

Useful variants
- If `npm install` fails with peer dependency issues, retry:

```bash
npm install --legacy-peer-deps
```

- Clear Expo cache:

```bash
npx expo start -c
```

- Reinstall from scratch:

```bash
rm -rf node_modules package-lock.json
npm install
```

Troubleshooting
- Android emulator: start an AVD before opening Expo. If Expo can't find a device, open the Android emulator manually.
- If you need to run a native build (`npx expo run:android`), ensure Android SDK and `ANDROID_HOME` are set.
- For Windows, use PowerShell commands or WSL for Unix-like behavior.

If you want, I can add these scripts into the repo to automate installs and retries.
