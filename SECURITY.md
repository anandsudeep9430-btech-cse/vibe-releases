# Security & APK Integrity Policy

## Official Signing Identity

Every official Vibe (`com.sudeep.vibe`) APK is signed exclusively by **Sudeep Anand** with the following SHA-256 certificate fingerprint:

```text
Signer DN:      CN=Sudeep Anand
Cert SHA-256:   51872f85351d90f0c3f929cdc5756c83b2fd121db445281ffb8a04dddbcc8330
```

Android App Links verification is published at `https://anandsudeep9430-btech-cse.github.io/vibe-releases/.well-known/assetlinks.json`.

## Verifying Your Downloaded APK

1. **Check the file SHA-256** against [`SHA256SUMS.txt`](./SHA256SUMS.txt) or [`version.json`](./version.json):
   ```bash
   shasum -a 256 app-universal-release.apk
   ```
2. **Verify the signing certificate** (if Android SDK build-tools are installed):
   ```bash
   apksigner verify --print-certs app-universal-release.apk
   ```
   Confirm the signer DN equals `CN=Sudeep Anand` and the SHA-256 digest matches the fingerprint above.

## Reporting a Vulnerability

If you discover a security issue, broken signature, spoofed release mirror, or vulnerability affecting Vibe or this release site, please email **`anandsudeep9430@gmail.com`** directly with reproduction details rather than posting sensitive details publicly.
