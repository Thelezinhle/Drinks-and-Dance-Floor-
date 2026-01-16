# 🍸 Drinks on the Dance Floor - Monorepo Structure

## 📁 Project Layout

```
drinks-on-the-dance-floor/
├── backend/                    # Node.js Express API Server
│   ├── src/
│   │   ├── routes/            # API route handlers
│   │   ├── controllers/        # Request controllers
│   │   ├── services/           # Business logic
│   │   ├── middleware/         # Express middleware
│   │   ├── types/              # TypeScript type definitions
│   │   ├── utils/              # Utility functions
│   │   └── index.ts            # Server entry point
│   ├── package.json
│   └── tsconfig.json
│
├── mobile/                     # React Native Expo Mobile App
│   ├── src/
│   │   ├── screens/            # Screen components
│   │   ├── components/         # Reusable components
│   │   ├── navigation/         # Navigation setup
│   │   ├── redux/              # State management
│   │   ├── services/           # API & services
│   │   ├── types/              # TypeScript definitions
│   │   ├── utils/              # Utility functions
│   │   └── App.tsx             # Root component
│   ├── package.json
│   └── app.json                # Expo config
│
├── shared/                     # Shared Types & Utilities
│   ├── src/
│   │   ├── types/              # Shared TypeScript types
│   │   ├── constants/          # Shared constants
│   │   └── utils/              # Shared utilities
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
├── .prettierrc                 # Code formatting rules
├── .eslintrc.json              # Linting configuration
├── tsconfig.json               # Root TypeScript config
├── package.json                # Root workspace config
└── PROJECT_OVERVIEW.md         # Project documentation
```

## 🛠 Workspace Commands

### Install Dependencies
```bash
npm install
```

### Development
```bash
# Run all workspaces in development
npm run dev

# Run specific workspace
npm run dev:backend
npm run dev:mobile
```

### Building
```bash
# Build all workspaces
npm run build

# Build specific workspace
npm run build:backend
npm run build:mobile
```

### Testing
```bash
# Run tests in all workspaces
npm run test

# Run specific workspace tests
npm run test:backend
npm run test:mobile
```

### Code Quality
```bash
# Lint all workspaces
npm run lint

# Format all workspaces
npm run format
```

## 📦 Workspace Structure

### Backend (`drinks-backend`)
- **Framework**: Express.js with TypeScript
- **Purpose**: REST API, WebSocket server, business logic
- **Key Directories**:
  - `routes/` - API endpoint definitions
  - `controllers/` - HTTP request handlers
  - `services/` - Business logic and data operations
  - `middleware/` - Authentication, validation, etc.
  - `types/` - TypeScript interfaces and types

### Mobile (`drinks-mobile`)
- **Framework**: React Native + Expo
- **Purpose**: iOS/Android cross-platform app
- **Key Directories**:
  - `screens/` - Full-page components (Login, Home, etc.)
  - `components/` - Reusable UI components
  - `navigation/` - Navigation configuration
  - `redux/` - Global state management
  - `services/` - API calls and external services
  - `types/` - App-specific TypeScript types

### Shared (`drinks-shared`)
- **Purpose**: Common types, utilities, constants
- **Key Directories**:
  - `types/` - Shared interfaces (API responses, etc.)
  - `constants/` - Shared constants and enums
  - `utils/` - Shared utility functions

## 🔧 Technology Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js, Express, TypeScript, Socket.io |
| **Mobile** | React Native, Expo, Redux, React Navigation |
| **Shared** | TypeScript, npm workspaces |
| **Code Quality** | ESLint, Prettier, Jest |

## 📝 Next Steps

1. **Backend Setup** - Initialize Express server and database
2. **Mobile Setup** - Initialize React Native app structure
3. **API Integration** - Connect frontend to backend
4. **Real-time Communication** - Implement Socket.io
5. **Location Tracking** - Add geolocation services

## 🚀 Development Workflow

1. **Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Work on Code**
   - Make changes to relevant workspace
   - Lint: `npm run lint`
   - Format: `npm run format`

3. **Test**
   - Run: `npm run test`

4. **Commit & Push**
   ```bash
   git commit -m "feat: description of changes"
   git push origin feature/your-feature-name
   ```

5. **Pull Request**
   - Create PR for code review

## 📚 Documentation

- [Project Overview](./PROJECT_OVERVIEW.md) - Full project specifications
- Backend README (coming soon)
- Mobile README (coming soon)
- API Documentation (coming soon)

---

**Status**: Phase 1 - Project Structure ✅ Completed
**Next Phase**: Backend Foundation Setup

Generated: January 14, 2026
