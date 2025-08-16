#!/bin/bash

# Firebase Emulator Startup Script
# This script starts the Firebase emulator suite with data import/export capabilities

echo "🚀 Starting Firebase Emulators..."

# Check if firebase-tools is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI not found. Installing..."
    npm install -g firebase-tools
fi

# Check if we're in the correct directory
if [ ! -f "firebase.json" ]; then
    echo "❌ firebase.json not found. Please run this script from the project root."
    exit 1
fi

# Create emulator data directory if it doesn't exist
if [ ! -d "emulator-data" ]; then
    echo "📁 Creating emulator-data directory..."
    mkdir emulator-data
fi

# Start emulators with data import/export
echo "🔥 Starting Firebase Emulators with data persistence..."
echo "📊 Emulator UI will be available at: http://localhost:4000"
echo "🔒 Auth Emulator: http://localhost:9099"
echo "🗄️  Firestore Emulator: http://localhost:8080"
echo "📦 Storage Emulator: http://localhost:9199"
echo "⚡ Functions Emulator: http://localhost:5001"
echo ""
echo "Press Ctrl+C to stop all emulators"
echo ""

# Start emulators with data import and export on exit
firebase emulators:start --import=./emulator-data --export-on-exit