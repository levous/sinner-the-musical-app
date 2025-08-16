# GEMINI.md

## Project Overview

This project is a cross-platform social photo sharing mobile application called "Sinner The Musical App". It is built with a React Native frontend and a Firebase backend. The application allows users to share photos, interact with each other through a messaging forum, and includes features for content moderation and role-based admin controls.

**Key Technologies:**

*   **Frontend:** React Native, TypeScript, React Navigation, Axios
*   **Backend:** Firebase (Authentication, Firestore, Storage, Cloud Functions), Node.js, Express.js
*   **Testing:** Jest

**Architecture:**

The application follows a client-server architecture. The React Native application acts as the client, which communicates with a backend API built with Firebase Cloud Functions. Authentication is handled client-side using Firebase Authentication, and the resulting OAuth tokens are used to authorize API requests. All data is stored in Firestore and Firebase Storage, and is accessed exclusively through the API.

## Building and Running

The project is set up to use Firebase emulators for local development, which allows for a complete offline development and testing environment.

**1. Start Emulators:**

To start all the Firebase emulators (Auth, Firestore, Storage, Functions), run the following command from the project root:

```bash
./scripts/start-emulators.sh
```

The Emulator UI will be available at `http://localhost:4000`.

**2. Seed Test Data:**

To populate the emulators with test data (users, photos, etc.), run the following command in a separate terminal while the emulators are running:

```bash
cd functions && npm run seed
```

**3. Run the React Native App:**

To start the React Native application, run the following commands from the project root:

```bash
cd react-ui
npm start
```

Then, follow the instructions to open the app in an iOS or Android simulator/emulator.

**4. Run Tests:**

To run the integration tests with the emulators, use the following script:

```bash
./scripts/test-with-emulators.sh
```

## Development Conventions

*   **TypeScript:** The project uses TypeScript for both the frontend and backend, ensuring type safety and improved code quality.
*   **Separation of Concerns:** The frontend and backend code are clearly separated into the `react-ui` and `functions` directories, respectively. This allows for independent development and deployment.
*   **API-Driven:** The frontend application is entirely driven by the backend API. All data is fetched and modified through API calls, and there is no direct client-side access to the database or storage.
*   **Firebase Emulators:** Local development and testing are done using the Firebase Emulator Suite. This ensures a consistent and isolated development environment.
*   **Planning:** The `plan.md` file outlines a detailed development plan, including the architecture, database schema, API design, and development phases. This indicates a structured and well-planned approach to the project.
*   **Scripts:** The `scripts` directory contains a collection of useful shell scripts for common development tasks, such as starting the emulators, seeding data, and running tests.
