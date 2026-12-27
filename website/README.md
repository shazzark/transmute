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

## Website analytics

Enable Web Analytics in the existing Vercel project's Analytics tab, then deploy. The plain-HTML integration loads `/_vercel/insights/script.js` once; no npm dependency or API key is needed. This path is supplied by Vercel after analytics is enabled and a deployment completes; it is not a local file.

After merging, visit the production site, confirm the analytics script and view request succeed in browser developer tools, and check the Vercel Analytics dashboard. Local static preview cannot supply Vercel's analytics endpoint. Collection is not verified until a real visit appears in the dashboard.

This setup records basic website page views only. It does not send custom events, download clicks, signup answers or Android app events. Custom event tracking is excluded because the current Vercel Hobby plan does not support it. A visit is not an installation or unique app user. The website includes a separate privacy disclosure; the offline Android app's privacy policy is unchanged.
