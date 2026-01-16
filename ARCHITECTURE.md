# Project Architecture & Flow

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     DRINKS ON THE DANCE FLOOR                   │
│                     System Architecture                          │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              MOBILE APP (React Native)                   │   │
│  │                                                           │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │            Navigation Stack                       │   │   │
│  │  │  • Auth Screens (Login, Register)               │   │   │
│  │  │  • Customer Screens (Home, Order, Map)          │   │   │
│  │  │  • Deliverer Screens (Tasks, Routes)            │   │   │
│  │  │  • Vendor Screens (Menu, Orders)                │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │                         ▼                                │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │         Location Services                        │   │   │
│  │  │  • GPS Tracking                                  │   │   │
│  │  │  • BLE Scanning                                  │   │   │
│  │  │  • Real-time Position Updates                    │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │                         ▼                                │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │         State Management (Redux)                 │   │   │
│  │  │  • User State                                    │   │   │
│  │  │  • Order State                                   │   │   │
│  │  │  • Location State                                │   │   │
│  │  │  • UI State                                      │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │                         ▼                                │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │         API & Services Layer                     │   │   │
│  │  │  • HTTP Client (Axios)                           │   │   │
│  │  │  • WebSocket Client (Socket.io)                  │   │   │
│  │  │  • Authentication Service                        │   │   │
│  │  │  • Location Service                              │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
                              ▼▼▼
                   (HTTPS + WebSocket)
                              ▼▼▼
┌──────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                           │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            EXPRESS.JS API SERVER                        │   │
│  │                                                           │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │         Route Layer                              │   │   │
│  │  │  /api/auth/*         - Authentication            │   │   │
│  │  │  /api/users/*        - User Management           │   │   │
│  │  │  /api/orders/*       - Order Operations          │   │   │
│  │  │  /api/venues/*       - Venue Management          │   │   │
│  │  │  /api/deliveries/*   - Delivery Tracking         │   │   │
│  │  │  /api/payments/*     - Payment Processing        │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │                         ▼                                │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │      Controller Layer                            │   │   │
│  │  │  • Request Validation                            │   │   │
│  │  │  • Response Formatting                           │   │   │
│  │  │  • Error Handling                                │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │                         ▼                                │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │      Service Layer (Business Logic)              │   │   │
│  │  │  • AuthService                                   │   │   │
│  │  │  • OrderService                                  │   │   │
│  │  │  • LocationService                               │   │   │
│  │  │  • DeliveryService                               │   │   │
│  │  │  • PaymentService                                │   │   │
│  │  │  • IdentificationService                         │   │   │
│  │  │  • MatchingService                               │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │                         ▼                                │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │      Real-time Communication (Socket.io)         │   │   │
│  │  │  • Order Events                                  │   │   │
│  │  │  • Location Broadcasting                         │   │   │
│  │  │  • Identification Signals                        │   │   │
│  │  │  • Notifications                                 │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  │                         ▼                                │   │
│  │  ┌──────────────────────────────────────────────────┐   │   │
│  │  │      Middleware Stack                            │   │   │
│  │  │  • JWT Authentication                            │   │   │
│  │  │  • CORS Handler                                  │   │   │
│  │  │  • Error Handler                                 │   │   │
│  │  │  • Request Validator                             │   │   │
│  │  │  • Rate Limiter                                  │   │   │
│  │  └──────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
                              ▼▼▼
                   (Database & Cache)
                              ▼▼▼
┌──────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                  │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           DATABASE LAYER                               │   │
│  │  ┌────────────────────────────────────────────────┐   │   │
│  │  │  Supabase (PostgreSQL)                         │   │   │
│  │  │  ├─ Users Table                                │   │   │
│  │  │  ├─ Orders Table                               │   │   │
│  │  │  ├─ Venues Table                               │   │   │
│  │  │  ├─ Deliveries Table                           │   │   │
│  │  │  ├─ Locations Table                            │   │   │
│  │  │  ├─ Payments Table                             │   │   │
│  │  │  └─ Ratings Table                              │   │   │
│  │  └────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌────────────────────────────────────────────────┐   │   │
│  │  │  Cache Layer (Redis - Optional)                │   │   │
│  │  │  ├─ Session Cache (30min TTL)                  │   │   │
│  │  │  ├─ User Profile Cache (5min)                  │   │   │
│  │  │  ├─ Location Cache (30sec)                     │   │   │
│  │  │  └─ Rate Limit Counter (1min)                  │   │   │
│  │  └────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌────────────────────────────────────────────────┐   │   │
│  │  │  Firebase Services                             │   │   │
│  │  │  ├─ Authentication                             │   │   │
│  │  │  ├─ Cloud Messaging (Push Notifications)       │   │   │
│  │  │  └─ Firestore (Optional backup)                │   │   │
│  │  └────────────────────────────────────────────────┘   │   │
│  │                                                         │   │
│  │  ┌────────────────────────────────────────────────┐   │   │
│  │  │  External Services                             │   │   │
│  │  │  ├─ Stripe (Payment Processing)                │   │   │
│  │  │  ├─ Google Maps (Geocoding & Routes)           │   │   │
│  │  │  ├─ SendGrid (Email)                           │   │   │
│  │  │  ├─ Twilio (SMS & OTP)                         │   │   │
│  │  │  └─ AWS S3 (Media Storage)                     │   │   │
│  │  └────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘

```

## 📱 Mobile App Component Hierarchy

```
App (Root Component)
├── Navigation Container
│   ├── Auth Stack
│   │   ├── LoginScreen
│   │   ├── RegisterScreen
│   │   ├── RoleSelectionScreen
│   │   └── OTPVerificationScreen
│   │
│   └── Main App Stack (Tabs)
│       ├── HomeTab
│       │   ├── VenueDiscoveryScreen
│       │   ├── SearchScreen
│       │   └── VenueDetailsScreen
│       │
│       ├── OrdersTab
│       │   ├── ActiveOrdersScreen
│       │   ├── OrderTrackingScreen
│       │   ├── OrderHistoryScreen
│       │   └── RatingScreen
│       │
│       └── ProfileTab
│           ├── ProfileScreen
│           ├── SettingsScreen
│           ├── PaymentMethodsScreen
│           ├── IdentificationSetupScreen
│           └── LogoutButton
│
└── Modal Screens (Overlays)
    ├── CheckoutModal
    ├── MenuBrowserModal
    ├── IdentificationModal
    └── ChatModal
```

## 🔄 Data Flow: Placing an Order

```
User Places Order
       ▼
[Mobile App] ──HTTP POST──► [Backend API]
       ◄────Socket.io────
              ▼
       [Order Service]
              ▼
      [Save to Database]
              ▼
      [Broadcast to Bartender]
              ▼
[Bartender App Receives Order]
              ▼
       [Bartender Prepares]
              ▼
      [Update Order Status]
              ▼
      [Broadcast to Deliverer]
              ▼
  [Deliverer Receives Offer]
              ▼
    [Deliverer Accepts]
              ▼
   [Calculate Route + ETA]
              ▼
[Broadcast Tracking to Customer]
              ▼
[Real-time Location Updates (2-5 sec)]
              ▼
  [Initiate Identification]
     (Visual/Audio/Proximity)
              ▼
[Hand-off Confirmation]
              ▼
      [Payment Release]
              ▼
     [Order Delivered ✅]
```

## 🗄️ Database Schema Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      USERS                                  │
├─────────────────────────────────────────────────────────────┤
│ id (PK) │ email │ password │ name │ role │ phone │ verified │
└─────────────────────────────────────────────────────────────┘
                            │
                    ┌───────┼───────┐
                    ▼       ▼       ▼
            ┌──────────────────────────────┐
            │        ORDERS                │
            ├──────────────────────────────┤
            │ id │ customer_id │ venue_id  │
            │ items │ status │ created_at │
            └──────────────────────────────┘
                    │       │
                    ▼       ▼
        ┌──────────────┐ ┌──────────────┐
        │  DELIVERIES  │ │   PAYMENTS   │
        ├──────────────┤ ├──────────────┤
        │ id │ order_id │ id │ order_id │
        │ deliverer_id │ status │ amount │
        │ location_gps │ stripe_intent │
        └──────────────┘ └──────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     VENUES                                  │
├─────────────────────────────────────────────────────────────┤
│ id │ name │ address │ location(GPS) │ manager_id │ capacity │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
        ┌──────────────────────────┐
        │     MENU_ITEMS           │
        ├──────────────────────────┤
        │ id │ venue_id │ name     │
        │ price │ image │ category │
        └──────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│              IDENTIFICATION_PATTERNS                        │
├─────────────────────────────────────────────────────────────┤
│ id │ user_id │ type │ pattern_data │ created_at │ updated_at│
└─────────────────────────────────────────────────────────────┘
```

## 🔐 Authentication Flow

```
[User Registration]
       ▼
[Input: Email, Password, Name, Role]
       ▼
[Backend Validation]
       ▼
[Hash Password with bcryptjs]
       ▼
[Store in Database]
       ▼
[Send Verification Email]
       ▼
[User Clicks Email Link]
       ▼
[Verify Email Token]
       ▼
[Mark Account as Verified]
       ▼
[User Can Login]
       ▼
[User Login]
       ▼
[Input: Email, Password]
       ▼
[Compare Password Hash]
       ▼
[Create JWT Token]
       ▼
[Token = { userId, role, email, iat, exp }]
       ▼
[Return Token to Mobile App]
       ▼
[Store Token Securely (Secure Store)]
       ▼
[Include Token in API Requests]
       ▼
[Backend Verifies JWT]
       ▼
[Grant Access to Protected Routes]
```

---

This architecture ensures:
- ✅ Scalable design
- ✅ Real-time synchronization
- ✅ Secure authentication
- ✅ Efficient data management
- ✅ Clear separation of concerns
