# Android packaging plan (free)

Package id (proposed, permanent once uploaded): com.nouraldhikr.app

Why not a TWA: a Trusted Web Activity needs /.well-known/assetlinks.json at the ROOT of the domain.
A GitHub project page (abdonateai92-star.github.io/nour-aldhikr/) cannot serve that file. Without it the app shows a browser address bar.

Chosen path: Capacitor wrapper that bundles these web files inside the app (works offline, no address bar)
and uses @capacitor/local-notifications to schedule prayer reminders natively, including when the app is closed.

Build (needs Node, JDK 17, Android SDK; all free):
  npm i @capacitor/core @capacitor/cli @capacitor/android @capacitor/local-notifications
  npx cap init "نور الذكر" com.nouraldhikr.app --web-dir=.
  npx cap add android
  npx cap sync && cd android && ./gradlew bundleRelease   # produces the .aab
Sign with an upload keystore you keep safe; Play App Signing holds the final key.

Play listing needs: privacy policy URL (privacy.html on this site), 512x512 icon, 1024x500 feature graphic, 2+ phone screenshots.
