#!/bin/sh

# Connect to Android device if ANDROID_ADB_HOST is set
if [ -n "$ANDROID_ADB_HOST" ]; then
  echo "Connecting to ADB at $ANDROID_ADB_HOST..."
  adb connect "$ANDROID_ADB_HOST" || true
  sleep 2
fi

exec "$@"
