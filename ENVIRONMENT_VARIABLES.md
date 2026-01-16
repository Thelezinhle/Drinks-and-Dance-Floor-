# 🔐 Complete Environment Variables Guide

This document covers **ALL** environment variables needed for the Drinks on the Dance Floor app across Backend, Mobile, and local development.

---

## Backend Environment Variables

### File Location
```
backend/.env
```

### Required Variables

#### **Supabase Configuration**
```env
# Get from: Supabase Dashboard → Settings → API
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (Admin key, keep secure!)
```

**Where to find:**
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Click **Settings** (gear icon)
4. Click **API**
5. Copy:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** → `SUPABASE_ANON_KEY`
   - **service_role** → `SUPABASE_SERVICE_KEY`

#### **Firebase Configuration**
```env
# Get from: Firebase Console → Project Settings
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"your-project-id",...}
```

**Where to find:**
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Click **Project Settings** (gear icon)
4. Copy **Project ID** → `FIREBASE_PROJECT_ID`
5. Go to **Service Accounts** tab
6. Click **Generate new private key**
7. Copy the entire JSON → `FIREBASE_SERVICE_ACCOUNT_KEY`

#### **Server Configuration**
```env
# Server port (default: 3000)
PORT=3000

# Environment (development | production)
NODE_ENV=development

# Socket.io CORS origins (comma-separated)
SOCKET_IO_CORS_ORIGIN=http://localhost:3000,http://localhost:19000,http://localhost:8081,exp://your-device-ip:19000
```

### Backend .env Example
```env
# === SUPABASE ===
SUPABASE_URL=https://xyzabc.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# === FIREBASE ===
FIREBASE_PROJECT_ID=drinks-dance-floor-prod
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"drinks-dance-floor-prod",...}

# === SERVER ===
PORT=3000
NODE_ENV=development
SOCKET_IO_CORS_ORIGIN=http://localhost:3000,http://localhost:19000,exp://192.168.1.100:19000
```

### Setup Steps for Backend
```powershell
# In backend/ directory
1. Copy template
   Copy-Item .env.example .env

2. Open .env in VS Code
   code .env

3. Fill in all values from Supabase and Firebase

4. Verify configuration
   .\check-env.ps1

5. Start server
   .\dev.ps1
```

---

## Mobile (Expo/React Native) Environment Variables

### File Location
```
mobile/.env
```

### Required Variables

#### **Firebase Configuration**
```env
# Get from: Firebase Console → Project Settings
FIREBASE_API_KEY=AIzaSyDxyz...
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_APP_ID=1:123456789:android:abc123...
```

#### **Backend API Connection**
```env
# Backend server URL
BACKEND_URL=http://localhost:3000

# For physical device testing:
# BACKEND_URL=http://192.168.1.100:3000
# BACKEND_URL=http://your-server-ip:3000
```

#### **Expo Configuration**
```env
# Expo development mode
EXPO_MODE=development

# For EAS builds (optional)
EAS_PROJECT_ID=your-eas-project-id
```

### Mobile .env Example
```env
# === FIREBASE ===
FIREBASE_API_KEY=AIzaSyDxyz123abc...
FIREBASE_AUTH_DOMAIN=drinks-dance-floor.firebaseapp.com
FIREBASE_PROJECT_ID=drinks-dance-floor-prod
FIREBASE_APP_ID=1:987654321:android:def456ghi789...

# === BACKEND ===
BACKEND_URL=http://localhost:3000

# === EXPO ===
EXPO_MODE=development
```

### Setup Steps for Mobile

#### **1. Get Firebase Credentials**
```
1. Go to Firebase Console
2. Create or select your project
3. Click Project Settings (gear icon)
4. Under "Your apps", select iOS or Android
5. Copy all credentials
```

#### **2. Create Mobile .env**
```powershell
# In mobile/ directory
$env:FIREBASE_API_KEY = "AIzaSyDxyz..."
$env:FIREBASE_AUTH_DOMAIN = "your-project.firebaseapp.com"
$env:FIREBASE_PROJECT_ID = "your-project-id"
$env:FIREBASE_APP_ID = "1:123456789:android:abc123..."
$env:BACKEND_URL = "http://localhost:3000"

# Create .env file
@"
FIREBASE_API_KEY=$env:FIREBASE_API_KEY
FIREBASE_AUTH_DOMAIN=$env:FIREBASE_AUTH_DOMAIN
FIREBASE_PROJECT_ID=$env:FIREBASE_PROJECT_ID
FIREBASE_APP_ID=$env:FIREBASE_APP_ID
BACKEND_URL=$env:BACKEND_URL
EXPO_MODE=development
"@ | Out-File -Encoding UTF8 .env
```

#### **3. Start Expo**
```powershell
# In mobile/ directory
npm install
npm run dev

# Or specific platform:
npm run dev:android
npm run dev:ios
npm run dev:web
```

---

## VS Code Run Configuration

### File: `.vscode/launch.json`

Create this file in the workspace root:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "🍸 Backend Server",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/backend/node_modules/.bin/tsx",
      "args": ["watch", "src/index.ts"],
      "cwd": "${workspaceFolder}/backend",
      "env": {
        "NODE_ENV": "development"
      },
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen",
      "preLaunchTask": "backend-env-check"
    },
    {
      "name": "📱 Expo Mobile",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/mobile/node_modules/.bin/expo",
      "args": ["start"],
      "cwd": "${workspaceFolder}/mobile",
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen",
      "preLaunchTask": "mobile-install-deps"
    },
    {
      "name": "🔍 Backend Health Check",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/backend/node_modules/.bin/tsx",
      "args": ["src/index.ts"],
      "cwd": "${workspaceFolder}/backend",
      "env": {
        "NODE_ENV": "development"
      },
      "preLaunchTask": "backend-check-env",
      "console": "integratedTerminal"
    }
  ]
}
```

### File: `.vscode/tasks.json`

Create this file to add pre-launch tasks:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "backend-env-check",
      "type": "shell",
      "command": "pwsh",
      "args": ["-ExecutionPolicy", "Bypass", "-File", "./backend/check-env.ps1"],
      "presentation": {
        "reveal": "always",
        "panel": "new"
      },
      "isBackground": false,
      "problemMatcher": []
    },
    {
      "label": "backend-check-env",
      "type": "shell",
      "command": "pwsh",
      "args": ["-ExecutionPolicy", "Bypass", "-File", "./backend/check-env.ps1"],
      "presentation": {
        "reveal": "always"
      }
    },
    {
      "label": "mobile-install-deps",
      "type": "shell",
      "command": "npm",
      "args": ["install"],
      "cwd": "${workspaceFolder}/mobile",
      "presentation": {
        "reveal": "silent"
      },
      "isBackground": false
    }
  ]
}
```

### How to Use VS Code Debug

**Backend:**
1. Press `F5` or `Ctrl+Shift+D`
2. Select "🍸 Backend Server"
3. Click ▶️ (Run)
4. Server starts at `http://localhost:3000`

**Mobile:**
1. Press `F5` or `Ctrl+Shift+D`
2. Select "📱 Expo Mobile"
3. Click ▶️ (Run)
4. Scan QR code with Expo app

---

## Environment Variables by Service

### Supabase
| Variable | Purpose | Example |
|----------|---------|---------|
| `SUPABASE_URL` | Database connection URL | `https://xyzabc.supabase.co` |
| `SUPABASE_ANON_KEY` | Public key for client operations | Long JWT key |
| `SUPABASE_SERVICE_KEY` | Admin key for server operations | Long JWT key (🔒 Keep secure!) |

### Firebase
| Variable | Purpose | Example |
|----------|---------|---------|
| `FIREBASE_PROJECT_ID` | Your Firebase project ID | `drinks-dance-floor-prod` |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Full service account JSON | `{"type":"service_account",...}` |
| `FIREBASE_API_KEY` | Web API key (mobile) | `AIzaSyDxyz...` |
| `FIREBASE_AUTH_DOMAIN` | Auth domain (mobile) | `your-project.firebaseapp.com` |
| `FIREBASE_APP_ID` | App ID (mobile) | `1:123456789:android:abc123...` |

### Server
| Variable | Purpose | Default |
|----------|---------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `SOCKET_IO_CORS_ORIGIN` | WebSocket CORS | `http://localhost:3000` |
| `BACKEND_URL` | Backend address (mobile) | `http://localhost:3000` |

---

## 🔒 Security Best Practices

### What to Keep Secret
- ❌ `FIREBASE_SERVICE_ACCOUNT_KEY` - Never commit
- ❌ `SUPABASE_SERVICE_KEY` - Admin access
- ❌ `FIREBASE_API_KEY` (on backend) - Server-side only

### What's Public
- ✅ `SUPABASE_ANON_KEY` - Public, but RLS protected
- ✅ `FIREBASE_API_KEY` (in mobile) - Public keys, but Firebase secures access
- ✅ `SUPABASE_URL` - Endpoint URL

### Git Protection
```bash
# Add to .gitignore
backend/.env
backend/.env.local
mobile/.env
mobile/.env.local
.env
.env.local
```

---

## Troubleshooting

### Backend Won't Start
```powershell
# Check environment
cd backend
./check-env.ps1

# Check Supabase credentials
curl https://your-supabase-url/rest/v1/users -H "Authorization: Bearer your-anon-key"

# Check Firebase credentials
npm run test  # If test setup exists
```

### Mobile Can't Connect to Backend
```
1. Check BACKEND_URL is correct
   - Use http://localhost:3000 for web
   - Use http://YOUR-IP:3000 for physical device
   
2. Check backend is running
   curl http://localhost:3000/health
   
3. Check Firebase credentials
   - Verify API_KEY, AUTH_DOMAIN, PROJECT_ID
   
4. Check Socket.io CORS
   - SOCKET_IO_CORS_ORIGIN must include your device/emulator IP
```

### Firebase Auth Issues
```
1. Check project ID matches across services
2. Verify service account JSON is valid
3. Check Firebase Console → Authentication → Sign-in methods enabled
4. Verify database rules allow your operations
```

---

## Quick Reference

### Start Everything (PowerShell)
```powershell
# Terminal 1: Backend
cd backend
./dev.ps1

# Terminal 2: Mobile
cd mobile
npm run dev

# Scanner: Scan Expo QR code with phone
```

### Test Connectivity
```bash
# Backend health
curl http://localhost:3000/health

# Backend database
curl http://localhost:3000/health/db

# Create test order (requires Firebase JWT)
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer YOUR_FIREBASE_JWT" \
  -H "Content-Type: application/json" \
  -d '{"venue_id":"test","items":[]}'
```

---

## Need Help?

- **Supabase Setup**: https://supabase.com/docs
- **Firebase Setup**: https://firebase.google.com/docs/setup
- **Expo Setup**: https://docs.expo.dev
- **Socket.io Docs**: https://socket.io/docs
