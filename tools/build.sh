#!/usr/bin/env bash
# Baut die APK ohne Gradle: aapt2 -> javac -> d8 -> zipalign -> apksigner.
# Voraussetzungen: JDK 17, Android build-tools 35, Android platform 35 (android.jar).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID_HOME="${ANDROID_HOME:-$HOME/android-sdk}"
BUILD_TOOLS="${BUILD_TOOLS:-$(ls -d "$ANDROID_HOME"/build-tools/* 2>/dev/null | sort -V | tail -1)}"
PLATFORM_JAR="${PLATFORM_JAR:-$(ls -d "$ANDROID_HOME"/platforms/*/android.jar 2>/dev/null | sort -V | tail -1)}"
JAVA_BIN="${JAVA_HOME:+$JAVA_HOME/bin/}"

if [ -z "$BUILD_TOOLS" ] || [ -z "$PLATFORM_JAR" ]; then
  echo "Android SDK nicht gefunden. Setze ANDROID_HOME oder BUILD_TOOLS/PLATFORM_JAR." >&2
  exit 1
fi

APP="$ROOT/app"
IMG="$APP/assets/img"
OUT="$ROOT/build"
WORK="$OUT/work"
APK="$OUT/Laden-1.2.0.apk"
KEYSTORE="${KEYSTORE:-$ROOT/tools/debug.keystore}"
KS_PASS="${KS_PASS:-android}"
KS_ALIAS="${KS_ALIAS:-laden}"

rm -rf "$WORK"
mkdir -p "$WORK/gen" "$WORK/classes" "$WORK/dex" "$OUT"

echo "1/6 Ressourcen -> FLAT"
"$BUILD_TOOLS/aapt2" compile --dir "$APP/res" -o "$WORK/res.zip"

echo "2/6 Assets vorbereiten (HTML, CSS, JS und echte Produktfotos)"
if [ "$(ls "$IMG"/p*.jpg 2>/dev/null | wc -l)" -ne 20 ] || [ ! -f "$IMG/fallback.svg" ]; then
  echo "Es fehlen Bilddateien in $IMG (20 p*.jpg + fallback.svg erwartet)." >&2
  exit 1
fi
mkdir -p "$WORK/assets"
cp -r "$APP/assets/css" "$APP/assets/js" "$WORK/assets/"
cp "$APP/assets/index.html" "$WORK/assets/index.html"
mkdir -p "$WORK/assets/img"
cp "$IMG"/*.jpg "$WORK/assets/img/"
cp "$IMG/fallback.svg" "$WORK/assets/img/"

echo "3/6 Linken -> APK-Basis + R.java"
"$BUILD_TOOLS/aapt2" link \
  -o "$WORK/base.apk" \
  -I "$PLATFORM_JAR" \
  --manifest "$APP/AndroidManifest.xml" \
  "$WORK/res.zip" \
  --java "$WORK/gen" \
  --min-sdk-version 26 \
  --target-sdk-version 34 \
  --version-code 10200 \
  --version-name 1.2.0 \
  --no-version-vectors \
  -A "$WORK/assets"
cp "$WORK/base.apk" "$WORK/base_unsigned.apk"

echo "4/6 Java -> .class -> classes.dex"
"${JAVA_BIN}javac" -source 8 -target 8 -encoding UTF-8 -nowarn \
  -bootclasspath "$PLATFORM_JAR" -classpath "$PLATFORM_JAR" \
  -d "$WORK/classes" \
  $(find "$WORK/gen" "$APP/java" -name '*.java')
"$BUILD_TOOLS/d8" --release --min-api 26 --lib "$PLATFORM_JAR" \
  --output "$WORK/dex" $(find "$WORK/classes" -name '*.class')

echo "5/6 DEX in APK + zipalign"
( cd "$WORK/dex" && zip -q "$WORK/base.apk" classes.dex )
"$BUILD_TOOLS/zipalign" -f 4 "$WORK/base.apk" "$WORK/aligned.apk"

echo "6/6 Signieren"
if [ ! -f "$KEYSTORE" ]; then
  "${JAVA_BIN}keytool" -genkeypair -keystore "$KEYSTORE" -alias "$KS_ALIAS" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$KS_PASS" -keypass "$KS_PASS" \
    -dname "CN=Laden App, O=Laden, C=DE"
fi
"$BUILD_TOOLS/apksigner" sign --ks "$KEYSTORE" --ks-key-alias "$KS_ALIAS" \
  --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" \
  --out "$APK" "$WORK/aligned.apk"
"$BUILD_TOOLS/apksigner" verify --print-certs "$APK" >/dev/null
echo "OK: $APK ($(du -h "$APK" | cut -f1))"