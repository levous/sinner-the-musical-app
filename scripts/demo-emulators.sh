#!/bin/bash

# Firebase Emulator Demo Script
# This script demonstrates the complete emulator setup and seeding process

echo "🎭 Sinner The Musical - Firebase Emulator Demo"
echo "=============================================="
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🧹 Cleaning up..."
    # Kill any remaining emulator processes
    pkill -f "firebase.*emulators" 2>/dev/null || true
    echo "✅ Demo completed!"
}

# Set trap to cleanup on script exit
trap cleanup EXIT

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

echo "1️⃣ Starting Firebase Emulators..."
echo "  This will start Auth, Firestore, Storage, and Functions emulators"
echo "  Press Ctrl+C to stop the demo"
echo ""

# Start emulators in background with timeout
timeout 60s firebase emulators:exec --import=./emulator-data "echo '✅ Emulators started successfully'" &
EMULATOR_PID=$!

# Wait a moment for emulators to start
sleep 3

echo "2️⃣ Seeding test data..."
echo "  Creating test users, photos, and messages..."
echo ""

# Run seed script
node scripts/seed-data.js

echo ""
echo "3️⃣ Emulator endpoints:"
echo "  🔒 Auth Emulator: http://localhost:9099"
echo "  🗄️  Firestore Emulator: http://localhost:8080"
echo "  📦 Storage Emulator: http://localhost:9199"
echo "  ⚡ Functions Emulator: http://localhost:5001"
echo "  📊 Emulator UI: http://localhost:4000"
echo ""
echo "4️⃣ Test accounts created:"
echo "  👤 user1@test.com / password123 (User)"
echo "  👤 user2@test.com / password123 (User)"
echo "  👑 admin@test.com / admin123 (Admin)"
echo ""
echo "✅ Demo setup complete!"
echo "   You can now test the React Native app with these emulated services."
echo "   Visit http://localhost:4000 to see the Firebase Emulator UI."
echo ""
echo "🚀 To start development:"
echo "   1. In one terminal: ./scripts/start-emulators.sh"
echo "   2. In another terminal: cd react-ui && npm start"
echo ""

# Wait for emulator process to finish
wait $EMULATOR_PID