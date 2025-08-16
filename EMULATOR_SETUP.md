# Firebase Emulator Setup Guide

This guide explains how to set up and use Firebase emulators for local development and testing.

## Prerequisites

- Node.js 18+ installed
- Firebase CLI installed globally: `npm install -g firebase-tools`
- Project dependencies installed: `npm install`

## Quick Start

### 1. Start Emulators

```bash
# From project root
./scripts/start-emulators.sh

# Or from functions directory
cd functions && npm run emulators
```

This will start all Firebase emulators:
- 🔒 **Auth Emulator**: http://localhost:9099
- 🗄️ **Firestore Emulator**: http://localhost:8080  
- 📦 **Storage Emulator**: http://localhost:9199
- ⚡ **Functions Emulator**: http://localhost:5001
- 📊 **Emulator UI**: http://localhost:4000

### 2. Seed Test Data

```bash
# Install firebase-admin if not already installed
npm install firebase-admin

# Run seed script (while emulators are running)
cd functions && npm run seed
```

This creates test accounts:
- 👤 `user1@test.com` / `password123` (User)
- 👤 `user2@test.com` / `password123` (User)  
- 👑 `admin@test.com` / `admin123` (Admin)

## React Native Configuration

The React Native app automatically connects to emulators in development mode.

### Environment Variables

Create `.env.development` from `.env.sample`:

```bash
cd react-ui
cp .env.sample .env.development
```

### Emulator Connection

The app checks for `__DEV__` and `USE_EMULATOR` environment variable:

```typescript
// Automatically connects to emulators in development
const USE_EMULATOR = __DEV__ && process.env.USE_EMULATOR !== 'false';
```

## Testing with Emulators`

### Integration Tests

```bash
# Run tests with emulators
./scripts/test-with-emulators.sh

# Or from functions directory
cd functions && npm run test:emulators
```

### Manual Testing

1. Start emulators: `./scripts/start-emulators.sh`
2. Seed data: `cd functions && npm run seed`
3. Start React Native: `cd react-ui && npm start`
4. Open emulator UI: http://localhost:4000

## Emulator Features

### Data Persistence

- Data is automatically exported on emulator shutdown
- Data is imported on emulator startup
- Stored in `./emulator-data/` directory

### Emulator UI

Access the Firebase Emulator UI at http://localhost:4000 to:
- View and edit Firestore documents
- Manage Auth users
- Monitor Cloud Functions logs
- Test Storage operations

### Security Rules Testing

Test Firestore and Storage security rules locally without affecting production:

```bash
# Rules are automatically loaded from:
# - firestore.rules
# - storage.rules
```

## Troubleshooting

### Common Issues

1. **Port conflicts**: Change ports in `firebase.json` if needed
2. **Connection refused**: Ensure emulators are running before starting the app
3. **Auth issues**: Clear emulator data: `rm -rf emulator-data/`

### Reset Emulator Data

```bash
# Stop emulators and remove data
rm -rf emulator-data/

# Restart and reseed
./scripts/start-emulators.sh
cd functions && npm run seed
```

### Debug Mode

Enable verbose logging:

```bash
# Set environment variable
export DEBUG=true

# Or modify .env.development
DEBUG=true
LOG_LEVEL=debug
```

## Production vs Development

### Development (with emulators)
- Set `USE_EMULATOR=true` 
- All data stored locally
- No charges for operations
- Fast iteration

### Production
- Set `USE_EMULATOR=false` or remove environment variable
- Connects to real Firebase services
- Standard Firebase pricing applies
- Deploy functions: `firebase deploy --only functions`

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Test with Emulators

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm install
      - name: Run tests with emulators
        run: ./scripts/test-with-emulators.sh
```

## Advanced Usage

### Custom Seed Data

Modify `scripts/seed-data.js` to add your own test data:

```javascript
// Add custom users, photos, messages
const customTestData = {
  users: [...],
  photos: [...], 
  messages: [...]
};
```

### Multiple Environments

Create different data sets for different testing scenarios:

```bash
# Create environment-specific data
firebase emulators:start --import=./test-data-scenario-1
firebase emulators:start --import=./test-data-scenario-2
```

This setup provides a complete local development environment that mirrors your production Firebase setup without any costs or risks to production data.