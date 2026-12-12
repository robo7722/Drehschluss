#!/bin/bash
# Baut die Android-App (APK) von Drehschluss: Vollbild-WebView, die immer die Live-Version laedt
# (Update-Pruefung des Spiels) und offline die mitgelieferte Version startet.
# Die App-Huelle hat eine eigene Versionsnummer (android/apk-version.txt). Nur wenn sich die Huelle aendert,
# wird sie erhoeht – dann bietet die installierte App beim Start den Download der neuen APK an.
# Voraussetzungen: ANDROID_HOME mit build-tools;34.0.0 und platforms;android-34, Java, Signaturschluessel.
set -e
cd "$(dirname "$0")/.."
SDK="${ANDROID_HOME:?ANDROID_HOME setzen}"; BT="$SDK/build-tools/34.0.0"; AJ="$SDK/platforms/android-34/android.jar"
KS="${KEYSTORE:-$HOME/.drehschluss.keystore}"; PASS="${KEYPASS:-drehschluss}"
VER=$(grep -o "VERSION = '[^']*'" src/data.js | cut -d"'" -f2); CODE=$(cat android/apk-version.txt)
OUT=$(mktemp -d); mkdir -p "$OUT/obj" "$OUT/dex" "$OUT/res" "$OUT/assets" "$OUT/src/de/rone/drehschluss"
[ -f "dist/Drehschluss-$VER.html" ] || node tools/build.js
cp "dist/Drehschluss-$VER.html" "$OUT/assets/index.html"
sed "s/@CODE@/$CODE/; s/@NAME@/1.$CODE (Spiel $VER)/" android/AndroidManifest.xml > "$OUT/AndroidManifest.xml"
sed "s/@CODE@/$CODE/" android/src/de/rone/drehschluss/MainActivity.java > "$OUT/src/de/rone/drehschluss/MainActivity.java"
javac -parameters -source 8 -target 8 -bootclasspath "$AJ" -classpath "$AJ" -d "$OUT/obj" "$OUT/src/de/rone/drehschluss/MainActivity.java" 2>&1 | grep -v "warning\|Picked up\|^Note" || true; ls "$OUT"/obj/de/rone/drehschluss/MainActivity.class >/dev/null
"$BT/d8" --lib "$AJ" --min-api 24 --output "$OUT/dex" "$OUT"/obj/de/rone/drehschluss/*.class
"$BT/aapt2" compile --dir android/res -o "$OUT/res/res.zip"
"$BT/aapt2" link -o "$OUT/base.apk" --manifest "$OUT/AndroidManifest.xml" -I "$AJ" --min-sdk-version 24 --target-sdk-version 34 -A "$OUT/assets" "$OUT/res/res.zip"
(cd "$OUT" && zip -q -j base.apk dex/classes.dex && "$BT/zipalign" -f -p 4 base.apk aligned.apk)
"$BT/apksigner" sign --ks "$KS" --ks-pass "pass:$PASS" --key-pass "pass:$PASS" --out Drehschluss.apk "$OUT/aligned.apk" 2>&1 | grep -v "Picked up" || true
"$BT/apksigner" verify Drehschluss.apk 2>&1 | grep -v "Picked up" || true
rm -rf "$OUT"; ls -la Drehschluss.apk; echo "App-Code $CODE, Spiel $VER"
