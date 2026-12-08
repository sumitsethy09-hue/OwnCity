# APK kaise banta hai

Sandbox me Android SDK nahi hai, isliye APK yahan build nahi hota.
GitHub khud build karega — repo me `.github/workflows/android.yml` daal diya hai.

1. GitHub par repo kholo -> **Actions** tab
2. Left me **Build Android APK** chuno -> **Run workflow** -> `main`
3. 5-8 minute baad run khatam hoga
4. Us run ke neeche **Artifacts** me `owncity-apk` milega — download karke
   `app-debug.apk` phone me install kar lo (unknown sources allow karna padega)

Ye Capacitor wrapper hai: wahi web game Android ke andar chalta hai.
Har push par APK apne aap dobara banega.
