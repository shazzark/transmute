# Transmute website

Static, dependency-free landing page. Preview from the repository root:

```powershell
python -m http.server 4173 --directory website
```

Open http://localhost:4173. The download buttons link to the versioned public GitHub APK. Tester signup opens the owner's Google Form; responses are not stored on the website. No environment variables, database or admin login are needed.

## Media

`images/app-preview-gallery.png` is an AI-edited presentation of owner-supplied app screenshots: transient notification/recovery notices were removed. It is labelled as edited, not raw QA evidence. It is not a replacement for device acceptance evidence. Other demonstration media in `images/` comes from earlier A13 verification. `images/brand-mark.png` and `favicon.png` reuse the Android project's branding.

## Vercel

Reuse the existing project: Root Directory `website`, Framework Preset `Other`, no Build Command, Output Directory `.`. Deployment follows the connected Git branch. No APK is stored in this website directory; GitHub Releases hosts the download and corresponding-source materials.
