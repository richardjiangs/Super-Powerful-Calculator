# Super Powerful Calculator

A self-contained offline mathematical workbench for the browser, macOS and Android.

[Try the calculator](./Calculator.html) · [Download for Mac](./Calculator.command) · [Download for Android](./Calculator.apk)

## What it does

- BigNumber arithmetic with selectable precision from 64 to 2,048 significant digits
- scientific functions, complex numbers and constants
- symbolic simplification and derivatives
- matrices, linear algebra and vectors
- statistics and sequences
- exact BigInt Fibonacci, GCD/LCM, primality and factorization helpers
- physical-unit conversion
- responsive function graphing in a Web Worker
- local history, memory and keyboard/touch input
- optional PIN-unlocked workspace using PBKDF2-SHA-256 and AES-GCM

The calculator is a broad general-purpose workbench, not literally every branch, theorem or specialist computer-algebra system. Verify high-stakes results independently.

## Privacy and security boundary

The calculator has no account, telemetry or cloud calculation service. The Android package declares no permissions, including no network permission.

The optional six-digit PIN unlocks encrypted notes and a formula shelf stored in the current browser profile or Android app data. It is a disclosed privacy feature. It does not install, clone, conceal or remove other apps, bypass operating-system security, or escape the normal browser/app sandbox.

## Mac

Download `Calculator.command`, then run:

```sh
cd ~/Downloads
chmod +x "Calculator.command"
./"Calculator.command"
```

If macOS requests approval, Control-click the file and choose **Open**, or approve it in **System Settings → Privacy & Security**. The launcher does not require administrator access and does not alter Gatekeeper or quarantine settings.

## Android

Download and open `Calculator.apk`. Android may ask you to temporarily allow installs from your browser or file manager.

The release APK is signed with a 3,072-bit RSA key. Certificate SHA-256:

```text
5bea11e88c90a5a9d0aa71e57fe9e38b0d3497fd1fad0e5786269560c1422020
```

## File checksums

SHA-256:

```text
c8e198e5385bc0982b563128e27e7b26d119ececccdf94f74f9cf096c3c3d8f7  Calculator.html
ef4281f305f6780a9a354b3f15818f46d273e057e530a653fe56fdd728d87c36  Calculator.command
0d0417262ed12552b24a0a96da9bce7d4697038052961f925c53387d92d0198d  Calculator.apk
```

## Build

Requirements:

- Node.js 22+
- Android Studio with JDK 17+ and Android SDK Platform 36.1 for the APK

```sh
npm install
npm run build
npm test
```

`npm run build:calculator` creates the single HTML file and embeds it in the Mac launcher. `npm run build:apk` packages the same HTML in an Android WebView, produces a non-debuggable release APK and signs it with a local key kept outside Git.

The download/advertising site used for deployment is in `site/`.

## Support

Bitcoin: `1G3owA2kPUuYS45XGyj8p8M3kgdHQzePBs`
