#!/bin/bash

# Firebase Emulator Test Script
# This script runs tests with the Firebase emulator suite for CI/CD

echo "🧪 Running tests with Firebase Emulators..."

# Check if firebase-tools is installed
if ! command -v firebase &> /dev/null; then
    echo "📦 Installing Firebase CLI..."
    npm install -g firebase-tools
fi

# Check if we're in the correct directory
if [ ! -f "firebase.json" ]; then
    echo "❌ firebase.json not found. Please run this script from the project root."
    exit 1
fi

# Create test data directory if it doesn't exist
if [ ! -d "test-data" ]; then
    echo "📁 Creating test-data directory..."
    mkdir test-data
fi

echo "🔥 Starting emulators and running tests..."

# Run tests with emulators
firebase emulators:exec --import=./test-data "npm run test:integration" || {
    echo "❌ Tests failed!"
    exit 1
}

echo "✅ All tests passed!"