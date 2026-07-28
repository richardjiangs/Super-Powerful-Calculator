#!/bin/bash
set -euo pipefail

repo_dir="$(cd "$(dirname "$0")/.." && pwd)"
android_dir="${repo_dir}/android"
tools_dir="${repo_dir}/.tools"
gradle_version="8.13"
gradle_home="${tools_dir}/gradle-${gradle_version}"
android_sdk="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-${HOME}/Library/Android/sdk}}"
android_studio_java="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
build_tools="${android_sdk}/build-tools/35.0.0"
release_keystore="${tools_dir}/spc-release.jks"
release_secret="${tools_dir}/spc-release.secret"

if [ -d "${android_studio_java}" ]; then
  export JAVA_HOME="${android_studio_java}"
fi

if [ ! -x "${JAVA_HOME:-}/bin/java" ]; then
  printf 'A Java 17+ runtime is required to build the APK.\n' >&2
  exit 1
fi

if [ ! -f "${android_sdk}/platforms/android-36.1/android.jar" ]; then
  printf 'Android SDK platform 36.1 is required at %s.\n' "${android_sdk}" >&2
  exit 1
fi

if [ ! -x "${build_tools}/apksigner" ] || [ ! -x "${build_tools}/zipalign" ]; then
  printf 'Android SDK Build-Tools 35.0.0 are required at %s.\n' "${build_tools}" >&2
  exit 1
fi

mkdir -p "${tools_dir}"
if [ ! -x "${gradle_home}/bin/gradle" ]; then
  archive="${tools_dir}/gradle-${gradle_version}-bin.zip"
  curl -fL "https://services.gradle.org/distributions/gradle-${gradle_version}-bin.zip" -o "${archive}"
  unzip -q "${archive}" -d "${tools_dir}"
  rm -f "${archive}"
fi

escaped_sdk="${android_sdk//\\/\\\\}"
printf 'sdk.dir=%s\n' "${escaped_sdk}" > "${android_dir}/local.properties"

if [ ! -f "${release_keystore}" ] || [ ! -f "${release_secret}" ]; then
  release_password="$(openssl rand -hex 24)"
  printf '%s' "${release_password}" > "${release_secret}"
  chmod 600 "${release_secret}"
  "${JAVA_HOME}/bin/keytool" \
    -genkeypair \
    -keystore "${release_keystore}" \
    -storepass "${release_password}" \
    -keypass "${release_password}" \
    -alias spc \
    -keyalg RSA \
    -keysize 3072 \
    -validity 10000 \
    -dname "CN=Super Powerful Calculator, O=Super Powerful Calculator, C=SG" \
    -noprompt
fi

"${gradle_home}/bin/gradle" \
  --no-daemon \
  --project-dir "${android_dir}" \
  :app:assembleRelease

apk_unsigned="${android_dir}/app/build/outputs/apk/release/app-release-unsigned.apk"
apk_aligned="${android_dir}/app/build/outputs/apk/release/app-release-aligned.apk"
release_password="$(cat "${release_secret}")"

"${build_tools}/zipalign" -f 4 "${apk_unsigned}" "${apk_aligned}"
"${build_tools}/apksigner" sign \
  --ks "${release_keystore}" \
  --ks-key-alias spc \
  --ks-pass "pass:${release_password}" \
  --key-pass "pass:${release_password}" \
  --out "${repo_dir}/Calculator.apk" \
  "${apk_aligned}"
unset release_password

cp "${repo_dir}/Calculator.apk" "${repo_dir}/site/public/Calculator.apk"

printf 'Built %s\n' "${repo_dir}/Calculator.apk"
