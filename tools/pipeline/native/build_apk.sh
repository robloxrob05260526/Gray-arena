#!/bin/bash
# build_apk.sh out.apk : release APK signed with the project key (KEYDIR holds gray.keystore + password.txt, never commit it)
: "${KEYDIR:=/mnt/project-files/native/signing}"
export GODOT_ANDROID_KEYSTORE_RELEASE_PATH=$KEYDIR/gray.keystore GODOT_ANDROID_KEYSTORE_RELEASE_USER=gray GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD=$(cat "$KEYDIR/password.txt")
cd "$(dirname "$0")/../../../native" && godot --headless --path . --export-release Android "$1"
