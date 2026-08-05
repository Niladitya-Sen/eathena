# Eathena

Eathena is an AI-powered nutrition companion built as a mobile-first product for logging meals, scanning food, tracking progress, and getting personalized nutrition guidance. It combines an Expo React Native app with a TypeScript/Express backend, Prisma/MySQL persistence, and AI services for meal analysis and conversational coaching.

## Why it stands out

- AI-assisted food analysis from both camera scans and barcodes.
- Personalized nutrition chat tailored to the signed-in user's goals, allergies, and preferences.
- Daily meal logging with calorie and macro tracking across week, month, and year views.
- Profile-aware onboarding, secure auth, and image uploads for a polished user experience.
- Built with a practical production stack: Expo Router, Express, Prisma, MySQL, JWT, Cloudinary, Azure OpenAI, and LangChain.

## Product Overview

The app is designed around a simple loop:

1. Create an account and set nutrition preferences.
2. Scan a packaged or cooked meal to estimate nutrition.
3. Log the meal into the daily intake timeline.
4. Review trends and progress over time.
5. Ask NutriGuide, the in-app AI assistant, for personalized advice.

### Core Features

- Authentication with signup, login, and secure token storage.
- Profile management, including avatar uploads and dietary preferences.
- Food scanning with camera capture or barcode lookup.
- AI nutrition estimates for packaged and unpackaged foods.
- Meal logging with nutrition facts, ingredients, allergens, and health rating.
- Progress dashboards for weekly, monthly, and yearly tracking.
- Chat-based nutrition assistant tuned to the user's profile.

## Tech Stack

### Mobile
- Expo Router
- React Native
- TypeScript
- React Hook Form and Zod
- Expo Camera, SecureStore, Image Picker, and Reanimated
- React Native Chart Kit for progress graphs

### Backend
- Node.js with Express
- TypeScript
- Prisma ORM
- MySQL
- JWT authentication
- Multer and Cloudinary for media handling
- Azure OpenAI and LangChain for AI-powered chat and vision analysis
- Zod for validation

## Architecture

```mermaid
flowchart LR
  A[Expo Mobile App] --> B[Express API]
  B --> C[(MySQL + Prisma)]
  B --> D[Cloudinary]
  B --> E[Azure OpenAI / LangChain]
  B --> F[Open Food Facts]
  A --> G[SecureStore Token]
```

### Main Backend Routes

- `/api/auth` for login and signup.
- `/api/profile` for profile retrieval and updates.
- `/api/vision` for image-based nutrition analysis.
- `/api/chat` for the personalized nutrition assistant.
- `/api/meals` for meal logging and progress reporting.
- `/api/media` for serving uploaded files.

## Repository Structure

- `backend/` - Express API, Prisma schema, migrations, and AI integrations.
- `mobile/` - Expo app, screens, components, contexts, and navigation.

## Getting Started

### Prerequisites

- Node.js 18+.
- A MySQL database.
- Cloudinary credentials.
- Azure OpenAI credentials.
- Expo CLI or the Expo Go app for mobile development.

### 1. Install dependencies

From the repo root, install both apps separately:

```bash
cd backend
npm install

cd ../mobile
npm install
```

### 2. Configure environment variables

#### Backend
Create a `backend/.env` file with the values required by the API:

```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="your-jwt-secret"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-key"
CLOUDINARY_API_SECRET="your-cloudinary-secret"
AZURE_OPENAI_API_KEY="your-azure-openai-key"
AZURE_OPENAI_API_MODEL_NAME="your-instance-name"
AZURE_OPENAI_API_DEPLOYMENT_NAME="your-deployment-name"
AZURE_OPENAI_API_VERSION="2024-xx-xx"
AZURE_OPENAI_API_ENDPOINT="https://your-resource.openai.azure.com/"
```

#### Mobile
The mobile client uses `mobile/env.ts` and `mobile/.env` for API configuration. Update the API URL so it points to your local backend or deployed server:

```env
EXPO_PUBLIC_API_URL="http://YOUR_LOCAL_IP:3000/api"
```

If you prefer, keep `mobile/env.ts` aligned with the same backend URL.

### 3. Run database migrations

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

### 4. Start the backend

```bash
cd backend
npm run dev
```

The API runs on `http://localhost:3000`.

### 5. Start the mobile app

```bash
cd mobile
npm run start
```

Then open the app in a simulator, emulator, or Expo Go.

## Available Scripts

### Backend
- `npm run dev` - Start the Express server with auto-reload.
- `npm run build` - Compile TypeScript.
- `npm run start` - Run the compiled server.

### Mobile
- `npm run start` - Start Expo.
- `npm run android` - Launch Android.
- `npm run ios` - Launch iOS.
- `npm run web` - Start the web version.
- `npm run lint` - Run linting.

## Notes

- The app uses JWT-protected routes, so the mobile client stores the token in SecureStore.
- Meals and progress are persisted through Prisma models and updated when a meal is logged.
- The vision flow uploads images to Cloudinary before sending them through the AI analysis pipeline.
- Barcode scanning falls back to Open Food Facts for packaged products.
