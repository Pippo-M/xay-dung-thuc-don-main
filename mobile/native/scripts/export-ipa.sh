#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${APPLE_TEAM_ID:?Set APPLE_TEAM_ID to your Apple Developer Team ID}"
: "${EXPORT_OPTIONS_PLIST:?Set EXPORT_OPTIONS_PLIST to an absolute ExportOptions.plist path}"
test -f "$EXPORT_OPTIONS_PLIST"
npm run build
npx cap sync ios
xcodebuild -project ios/App/App.xcodeproj -scheme App \
  -configuration Release -destination 'generic/platform=iOS' \
  -archivePath artifacts/NutriAI.xcarchive \
  DEVELOPMENT_TEAM="$APPLE_TEAM_ID" -allowProvisioningUpdates archive
xcodebuild -exportArchive -archivePath artifacts/NutriAI.xcarchive \
  -exportPath artifacts/ipa -exportOptionsPlist "$EXPORT_OPTIONS_PLIST" \
  -allowProvisioningUpdates
