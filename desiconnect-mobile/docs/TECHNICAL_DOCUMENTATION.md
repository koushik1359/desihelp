# DesiConnect Mobile Frontend

## Short Architecture Summary

This repository contains an Expo-based React Native mobile frontend for the Desi Help marketplace. The app is organized as a screen-centric client with a single stack navigator, a shared HTTP layer, and feature-specific API modules. It integrates with an already existing backend rather than embedding business logic locally, so most application behavior is driven by backend categories, dynamic fields, ad records, messages, and notifications.

At runtime, the architecture is straightforward:

1. `App.js` boots the app and renders `AppNavigator`.
2. `AppNavigator.js` defines a stack-based navigation flow across authentication, discovery, ad posting, profile, chat, and notifications screens.
3. `src/api/axiosInstance.js` centralizes API communication, automatically attaching a JWT stored in Expo Secure Store for protected requests.
4. Screen components orchestrate user interactions, fetch backend data through thin API wrappers, and keep state locally with React hooks.
5. Dynamic category metadata from the backend drives mobile search filters and ad-posting fields so that the mobile app can mirror the existing web application without hardcoding every vertical.

The design is best described as a lightweight mobile client over a mature backend API. Navigation, UI composition, local state, secure token persistence, and device features such as image selection and location services live in the mobile layer; listing logic, category taxonomy, messaging persistence, notifications, and user records remain server-owned.

---

# 1. Executive Summary

## 1.1 Purpose

DesiConnect Mobile is a React Native and Expo application that extends the Desi Help web platform into a mobile experience. The mobile application consumes the same backend APIs as the web application and reproduces the core marketplace workflows on handheld devices:

- browse marketplace categories
- search listings
- view listing details
- create and manage ads
- chat with other users
- review notifications
- manage account access and profile information

The repository reflects a frontend-only mobile project. It does not contain backend services or database schema definitions. Instead, the codebase focuses on mobile presentation, client-side workflow orchestration, token handling, image upload preparation, and basic device integrations such as location and gallery access.

## 1.2 Business Value

The application delivers several strategic benefits:

| Goal | Mobile Benefit |
| --- | --- |
| Extend the web platform to mobile | Users can browse and post ads on phones without relying on desktop browsers |
| Reuse proven backend capabilities | Faster delivery because backend APIs, categories, ads, and messaging already exist |
| Increase community engagement | Notifications, chat, and lightweight search improve response times |
| Preserve product consistency | Dynamic backend-driven filters and category fields help mobile stay aligned with web behavior |

## 1.3 Architectural Positioning

```mermaid
flowchart LR
    U["Mobile User"] --> M["DesiConnect Mobile App\n(Expo / React Native)"]
    M --> API["Existing Backend API"]
    API --> DB["Database / Persistent Storage"]
    API --> FS["Image Storage / Static Media"]
    W["Existing Web App"] --> API
```

The mobile app sits as a new client channel beside the web application rather than as an independent platform.

---

# 2. Project Overview

## 2.1 Product Scope

The mobile app focuses on core classifieds and marketplace functionality:

- authentication: registration and login
- category discovery from backend-managed taxonomy
- category-specific browsing
- dynamic filtering
- full-text and structured search
- ad details with contact options
- ad creation and editing with dynamic fields and image upload
- user profile and personal listings
- in-app chat
- notifications

## 2.2 Delivery Model

The codebase uses Expo SDK 54 with React Native 0.81 and React 19. This makes the application relatively fast to iterate on while still supporting native Android builds through Expo prebuild and EAS configuration.

## 2.3 Audience

The interface and content strongly suggest the app serves a community classifieds use case, specifically the Desi community targeted by the Desi Help platform. Content such as category browsing, posting ads, local search, and direct seller contact are central to the user journey.

## 2.4 Product Principles Observed in the Code

- backend-first integration rather than duplicated logic
- simple screen-based flows
- mobile-friendly UI using cards, chips, bottom sheets, and stacked forms
- low infrastructure overhead
- pragmatic handling of platform issues, especially around storage and file upload

---

# 3. Problem Statement

## 3.1 Problem

The existing web application already supported a classified marketplace, but users increasingly expect a dedicated mobile experience. Relying solely on the web interface introduces friction for high-frequency mobile behaviors such as checking new listings, responding to inquiries, posting ads with camera-roll images, using the device location, and opening call, email, or map actions directly from a listing.

## 3.2 Constraints

The project needed to work with an already established backend. That implies:

- API contracts were largely pre-existing
- mobile needed to adapt to backend naming and payload shapes
- listing categories and field definitions should remain backend-managed
- the mobile team needed to replicate web functionality without rebuilding domain logic

## 3.3 Solution Direction

The implemented solution was to build a React Native frontend that:

- uses the same API endpoints as the web app
- stores authentication tokens locally on device
- renders backend-driven forms and filters
- preserves user flows already familiar from the web product

---

# 4. System Architecture

## 4.1 High-Level Architecture

```mermaid
flowchart TD
    A["App Entry\nApp.js"] --> B["Navigation Layer\nAppNavigator"]
    B --> C["Screen Layer\nHome, Search, Category, Ad Details,\nAdd Ad, Profile, Chat, Notifications"]
    C --> D["API Modules\nadApi, authApi, categoryApi,\nmessageApi, notificationApi"]
    D --> E["Shared Transport\naxiosInstance / fetch"]
    E --> F["Backend REST API"]
    C --> G["Local Persistence\nExpo Secure Store"]
    C --> H["Device Services\nImage Picker, Location, Linking"]
```

## 4.2 Architectural Style

The app uses a presentation-and-service layering pattern:

- presentation layer: React Native screens and reusable modal component
- navigation layer: stack navigation
- service layer: API wrapper modules
- storage layer: secure token and user persistence
- integration layer: backend REST endpoints and selected device capabilities

There is no global store such as Redux, MobX, Zustand, or React Query. State is distributed across screens using React hooks.

## 4.3 Why This Architecture Fits the Use Case

This design is appropriate for a medium-sized mobile frontend because:

- the backend already owns domain rules
- the app has a finite number of screens
- server data is fetched on demand rather than continuously synchronized
- local state is sufficient for current complexity

## 4.4 Main Subsystems

| Subsystem | Responsibility | Primary Files |
| --- | --- | --- |
| Bootstrapping | Starts app and loads global styles | `App.js`, `index.js`, `global.css` |
| Navigation | Registers screen routes and stack behavior | `src/navigation/AppNavigator.js` |
| Configuration | Selects API and image base URLs | `src/Config.js` |
| API Access | Wraps backend endpoints and auth headers | `src/api/*.js` |
| Authentication | Login, register, token persistence, local user retrieval | `src/api/authApi.js`, `src/api/axiosInstance.js` |
| Listing Discovery | Categories, category ads, filters, search | `src/screens/HomeScreen.js`, `src/screens/CategoryScreen.js`, `src/screens/SearchScreen.js` |
| Listing Management | Create, edit, delete, user-specific ads | `src/screens/AddAdScreen.js`, `src/screens/MyAdsScreen.js`, `src/api/adApi.js` |
| Engagement | Ad details, chat, notifications | `src/screens/AdDetailsScreen.js`, `src/screens/ChatScreen.js`, `src/screens/NotificationsScreen.js` |
| Profile | User summary and settings shell | `src/screens/ProfileScreen.js`, `src/screens/ProfileSettingsScreen.js` |
| Location UX | Reusable location search modal | `src/components/MapModal.js` |

---

# 5. Technology Stack

## 5.1 Core Technologies

| Layer | Technology | Version / Evidence | Purpose |
| --- | --- | --- | --- |
| Framework | Expo | `package.json`, `app.json` | Managed React Native runtime and build tooling |
| UI Runtime | React | `19.1.0` | Component model and hooks |
| Native App | React Native | `0.81.5` | Mobile UI framework |
| Navigation | `@react-navigation/native`, `@react-navigation/native-stack` | `package.json` | Screen navigation |
| HTTP | Axios | `package.json` | Authenticated JSON API client |
| Storage | Expo Secure Store | `app.json`, `package.json` | Secure JWT and user storage |
| Styling | NativeWind + Tailwind CSS | `babel.config.js`, `tailwind.config.js` | Utility-first styling in React Native |
| Media | Expo Image Picker | `package.json` | Selecting images for ads |
| Location | Expo Location | `package.json` | Current-location retrieval and reverse geocoding |
| Date Input | Community DateTimePicker | `package.json` | Dynamic date field support |
| Maps/Location Search | OpenStreetMap Nominatim via `fetch` | `HomeScreen.js`, `MapModal.js` | Address search and reverse geocoding |
| Native Build | Android Gradle + Expo prebuild | `android/`, `eas.json` | Android packaging and deployment |

## 5.2 Styling Strategy

The project uses utility classes through NativeWind:

```js
// App.js
import "./global.css";
```

```css
/* global.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

This allows screens to define UI quickly using `className` values such as `bg-orange-600`, `rounded-xl`, and `border-gray-100`.

## 5.3 Native Platform Configuration

The repository includes an Android prebuild:

- `android/app/build.gradle`
- `android/app/src/main/AndroidManifest.xml`
- `android/app/src/main/java/com/desiconnect/mobile/MainActivity.kt`
- `android/app/src/main/java/com/desiconnect/mobile/MainApplication.kt`

The app enables:

- Hermes JavaScript engine
- React Native new architecture
- edge-to-edge rendering
- location permissions
- internet connectivity

---

# 6. Repository Structure Explanation

## 6.1 Top-Level Structure

| Path | Role |
| --- | --- |
| `App.js` | Main React entry component that renders `AppNavigator` and `StatusBar` |
| `index.js` | Registers the React root component with Expo |
| `app.json` | Expo app metadata, permissions, plugins, package identifiers, splash and icon configuration |
| `eas.json` | EAS build profiles for development, preview, and production Android outputs |
| `package.json` | Dependency manifest and developer scripts |
| `babel.config.js` | Babel presets and plugins, including NativeWind and Reanimated |
| `tailwind.config.js` | Tailwind scan targets for the app and `src` tree |
| `global.css` | Tailwind entrypoint stylesheet for NativeWind |
| `assets/` | Static assets such as icons, splash assets, and a standalone HTML map artifact |
| `src/` | Main application source code |
| `android/` | Expo-generated Android native project |
| `dist/` | Build output directory, empty in this repository snapshot |

## 6.2 Source Tree

| Path | Role |
| --- | --- |
| `src/Config.js` | Chooses API and image host URLs |
| `src/api/axiosInstance.js` | Shared axios client with JWT interceptor |
| `src/api/authApi.js` | Login, registration, logout, and current-user retrieval |
| `src/api/adApi.js` | Ad CRUD, category ad retrieval, user ad retrieval, and search |
| `src/api/categoryApi.js` | Category listing and category filter metadata retrieval |
| `src/api/categoryFieldApi.js` | Dynamic form fields for ad posting by category |
| `src/api/messageApi.js` | Chat message retrieval, send, read status, and chat user lookup |
| `src/api/notificationApi.js` | Notification retrieval and read/clear operations |
| `src/navigation/AppNavigator.js` | Stack route registration |
| `src/components/MapModal.js` | Reusable modal for searching or selecting locations |
| `src/screens/*.js` | Screen components for all end-user flows |

## 6.3 Important Screen Files and Their Roles

| File | Responsibility |
| --- | --- |
| `src/screens/HomeScreen.js` | Landing page, category discovery, hero search, login/profile shortcuts |
| `src/screens/LoginScreen.js` | Email/password authentication |
| `src/screens/RegisterScreen.js` | Account creation |
| `src/screens/CategoryScreen.js` | Category listing grid with client-side fallback filtering |
| `src/screens/SearchScreen.js` | Search UI with category selector and backend-driven filters |
| `src/screens/AdDetailsScreen.js` | Detailed ad view with contact actions and chat entry |
| `src/screens/AddAdScreen.js` | Dynamic ad creation and editing form with image upload and location selection |
| `src/screens/ProfileScreen.js` | User profile summary and personal listing dashboard |
| `src/screens/ProfileSettingsScreen.js` | Settings UI shell; persistence is not yet wired to backend |
| `src/screens/MyAdsScreen.js` | List, filter, edit, refresh, and delete user ads |
| `src/screens/ChatScreen.js` | Polling-based conversation UI for ad-specific messaging |
| `src/screens/NotificationsScreen.js` | Notifications inbox with read and clear behavior |
| `src/screens/AddAdScreen_backup.js` | Backup or legacy copy of the ad form; not part of active routing |

## 6.4 Notable Repository Observations

- `expo-router` is configured as a plugin but not used for routing; the app uses React Navigation directly.
- `react-native-webview` exists in dependencies, and `assets/map.html` exists, but the current `MapModal` implementation does not reference WebView or the HTML map artifact.
- `AddAdScreen_backup.js` appears to be a non-production backup file and should be treated as technical debt unless intentionally retained.
- No automated test suite or CI configuration is present in the repository snapshot.

---

# 7. Application Architecture

## 7.1 Boot Process

The startup path is short and easy to follow:

```js
// App.js
export default function App() {
  return (
    <>
      <StatusBar style="auto" />
      <AppNavigator />
    </>
  );
}
```

The app boots into the stack navigator with `Home` configured as the initial route.

## 7.2 Route Registration

The navigation layer is centralized in a single file:

```js
<Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
  <Stack.Screen name="Login" component={LoginScreen} />
  <Stack.Screen name="Register" component={RegisterScreen} />
  <Stack.Screen name="Home" component={HomeScreen} />
  <Stack.Screen name="CategoryDetails" component={CategoryScreen} />
  <Stack.Screen name="AdDetails" component={AdDetailsScreen} />
  <Stack.Screen name="Search" component={SearchScreen} />
  <Stack.Screen name="AddAd" component={AddAdScreen} />
  <Stack.Screen name="Profile" component={ProfileScreen} />
  <Stack.Screen name="ProfileSettings" component={ProfileSettingsScreen} />
  <Stack.Screen name="MyAds" component={MyAdsScreen} />
  <Stack.Screen name="Chat" component={ChatScreen} />
  <Stack.Screen name="Notifications" component={NotificationsScreen} />
</Stack.Navigator>
```

## 7.3 Architectural Layers in Practice

### UI Layer

Each screen owns its visual layout, request timing, local loading states, interaction handlers, and basic data transformation for display.

### API Layer

Each feature area has a lightweight API helper file for authentication, ads, categories, messages, or notifications. This keeps network code out of view components, although request orchestration still remains screen-driven.

### Storage Layer

Secure local persistence is used for the JWT token and serialized user object.

### Integration Layer

Third-party and device integrations include Expo Secure Store, Expo Image Picker, Expo Location, React Native Linking, and Nominatim geocoding via HTTP.

## 7.4 Screen-Centric Rather Than Domain-Centric State

The architecture favors simplicity:

- state is held close to the component that uses it
- there is no cross-screen central cache
- route params are used to pass ad IDs, titles, category context, and edit flags

This works for the current scale but produces some duplication, especially in image URL parsing, location parsing, filter UI rendering, and auth guarding on multiple screens.

---

# 8. UI Components and Screens

## 8.1 UI Design Language

The app uses a consistent visual language across screens:

- orange accent color for primary calls to action
- white and gray card-based surfaces
- rounded corners and chip selectors
- light-weight iconography via Ionicons and FontAwesome
- scrollable layouts optimized for mobile touch interaction

## 8.2 Home Screen

### Purpose

Acts as the marketplace landing page and top-level discovery surface.

### Key Functions

- loads categories from backend
- checks current user from Secure Store
- offers search entry by category and location
- shows promotional and trust-building content
- routes to profile, notifications, and add-ad flow

### Distinctive Features

- hero search card
- location search using Nominatim
- current-location autofill via Expo Location
- category grid with icon styling

### Screenshot Placeholder

`[Screenshot Placeholder: Home Screen with hero search, category grid, and header actions]`

## 8.3 Login Screen

### Purpose

Provides credential-based access using email and password.

### Behavior

- validates non-empty fields
- calls `loginUser`
- stores JWT and user in secure storage through API helper
- resets navigation stack to `Home` on success

### Screenshot Placeholder

`[Screenshot Placeholder: Login form with email, password, and login CTA]`

## 8.4 Register Screen

### Purpose

Creates a new user account.

### Behavior

- captures name, email, and password
- calls `registerUser`
- redirects the user back to login after success

### Screenshot Placeholder

`[Screenshot Placeholder: Registration form with name, email, password, and sign-up CTA]`

## 8.5 Category Screen

### Purpose

Displays ads within a chosen category.

### Behavior

- fetches ads by category ID
- fetches dynamic filters for that category
- renders ads in a two-column grid
- applies client-side fallback filters if backend filtering is incomplete

### Notes

The code explicitly includes this comment:

```js
// TODO: Update API to support filters
```

This indicates the mobile UI is ready for backend-driven filtering, but currently compensates with partial client-side filtering when needed.

### Screenshot Placeholder

`[Screenshot Placeholder: Category listing grid with filter badge and modal filter sheet]`

## 8.6 Search Screen

### Purpose

Provides structured search across categories with dynamic backend filters.

### Behavior

- loads all categories
- selects a category
- loads dynamic filter metadata
- builds a filter payload
- calls backend search
- displays matching ads in a list format

### Observations

- `initialCategory` from the home search flow is supported
- `initialLocation` handling is recognized in comments but not fully implemented

### Screenshot Placeholder

`[Screenshot Placeholder: Search screen with category selector, search field, and filters modal]`

## 8.7 Ad Details Screen

### Purpose

Shows a full ad record and its engagement options.

### Behavior

- requires login before viewing
- loads ad by ID
- parses location and dynamic field payloads
- supports phone, email, map, and chat actions
- prevents self-chatting

### Screenshot Placeholder

`[Screenshot Placeholder: Ad detail page with image carousel, pricing, details, seller info, and action bar]`

## 8.8 Add Ad Screen

### Purpose

Supports new ad creation and editing existing ads.

### Behavior

- requires authenticated user
- loads categories
- loads backend-managed dynamic fields per category
- supports text, number, textarea, select, boolean, date, and location-like fields
- opens image picker for uploads
- uses modal location selection
- posts or updates ads using `createAd` or `updateAd`

### Screenshot Placeholder

`[Screenshot Placeholder: Dynamic ad posting form with category selector, fields, location picker, and image upload]`

## 8.9 Profile Screen

### Purpose

Summarizes account data and the user’s ad portfolio.

### Behavior

- retrieves user from secure storage
- retrieves user ads from backend
- shows totals for all, active, pending, and rejected ads
- links to settings and My Ads

### Screenshot Placeholder

`[Screenshot Placeholder: Profile summary with stats cards and user ad list]`

## 8.10 Profile Settings Screen

### Purpose

Presents account, notification, privacy, and app preference settings.

### Current State

This screen is primarily a UI shell. Save and delete operations currently show alerts and `TODO` comments rather than calling backend APIs.

### Screenshot Placeholder

`[Screenshot Placeholder: Settings screen with account, notifications, privacy, and language preferences]`

## 8.11 My Ads Screen

### Purpose

Provides operational management of the user’s posted ads.

### Behavior

- fetches user ads
- filters them by status
- supports pull-to-refresh
- allows edit and delete actions

### Screenshot Placeholder

`[Screenshot Placeholder: My Ads grid with status chips and edit/delete controls]`

## 8.12 Chat Screen

### Purpose

Implements ad-based messaging between buyer and seller.

### Behavior

- requires login
- polls messages every 3 seconds
- marks incoming messages as read
- uses optimistic message rendering when sending

### Screenshot Placeholder

`[Screenshot Placeholder: Chat conversation with message bubbles and send composer]`

## 8.13 Notifications Screen

### Purpose

Displays server-generated notifications and routes users into relevant content.

### Behavior

- loads notifications for current user
- marks notifications as read
- clears notifications in bulk
- navigates to ad details using `redirect_url`

### Screenshot Placeholder

`[Screenshot Placeholder: Notification list showing unread highlight states and clear-all action]`

## 8.14 Reusable Location Modal

`src/components/MapModal.js` is the only reusable UI component in the app outside the screen layer. It encapsulates:

- Nominatim location search
- current-location capture
- selection callback back into screen form state

This component supports both the main ad location and dynamic location fields such as `from_location` and `to_location`.

---

# 9. Navigation Flow

## 9.1 Route Map

```mermaid
flowchart TD
    H["Home"] --> L["Login"]
    H --> R["Register"]
    H --> C["CategoryDetails"]
    H --> S["Search"]
    H --> A["AddAd"]
    H --> P["Profile"]
    H --> N["Notifications"]
    L --> H
    R --> L
    C --> D["AdDetails"]
    S --> D
    P --> M["MyAds"]
    P --> PS["ProfileSettings"]
    M --> A
    M --> D
    D --> CH["Chat"]
    N --> D
```

## 9.2 Access Model

The app uses selective guarding rather than a dedicated auth gate or protected navigator tree.

Protected flows include:

- ad details
- add ad
- profile
- profile settings
- my ads
- chat
- notifications

The implementation checks authentication inside screens with `getCurrentUser()` and redirects to `Login` when necessary.

## 9.3 Navigation Patterns

| Pattern | Where Used | Purpose |
| --- | --- | --- |
| `navigation.navigate` | Most screen transitions | Standard forward navigation |
| `navigation.goBack` | Detail and modal-like screens | Return to previous screen |
| `navigation.replace` | Login-required redirects | Prevent access to protected screen without auth |
| `navigation.reset` | After login/logout | Reset back stack cleanly |

## 9.4 Observed Navigation Gaps

- no bottom-tab or drawer shell despite multiple top-level areas
- no centralized auth state
- no deep-link handling defined beyond Android manifest HTTPS query support
- notifications only route to ad details based on URL parsing

---

# 10. API Integration

## 10.1 Integration Philosophy

The mobile app is tightly coupled to a REST API already serving the web application. Instead of modeling a mobile-specific backend abstraction, the app sends requests directly to the existing endpoints and adapts to response shapes in the screen layer.

## 10.2 Configuration

`src/Config.js` defines environment URLs:

```js
const ENV = {
  dev: {
    apiUrl: `http://${LOCAL_IP}:4000/api/`,
    imgUrl: `http://${LOCAL_IP}:4000`,
  },
  prod: {
    apiUrl: "https://api.desihelp.online/api/",
    imgUrl: "https://desihelp.online",
  },
};
```

The current implementation always returns production:

```js
const getEnvVars = (env = Constants.expoConfig.releaseChannel) => {
  return ENV.prod;
};
```

That means development currently points to production unless the file is changed. This is a significant implementation detail.

## 10.3 Shared Axios Client

`src/api/axiosInstance.js` creates a shared client:

```js
const axiosInstance = axios.create({
  baseURL: ENV.apiUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});
```

It also injects the JWT for non-public routes:

```js
const publicRoutes = ["/login", "/register", "/send-otp", "/verify-otp"];
if (token && !isPublic) {
  config.headers["Authorization"] = `Bearer ${token}`;
}
```

## 10.4 Endpoint Inventory

| Feature | Method | Endpoint Pattern | Used In |
| --- | --- | --- | --- |
| Login | `POST` | `/login` | `authApi.js` |
| Register | `POST` | `/register` | `authApi.js` |
| Categories | `GET` | `/categories` | `categoryApi.js` |
| Category filters | `GET` | `/categories/filters/:categoryId` | `categoryApi.js` |
| Category fields | `GET` | `/categories/:categoryId/fields` | `categoryFieldApi.js` |
| Ads by category | `GET` | `/adds/category/:categoryId` | `adApi.js` |
| Ad details | `GET` | `/adds/adDetails/:adId` | `adApi.js` |
| Create ad | `POST` | `/adds` | `adApi.js` |
| Search ads | `GET` | `/adds/category/:categoryId?query` | `adApi.js` |
| User ads | `GET` | `/adds/users/:userId?page=&limit=` | `adApi.js` |
| Update ad | `PUT` | `/adds/:adId` | `adApi.js` |
| Delete ad | `DELETE` | `/adds/:adId` | `adApi.js` |
| Get messages | `GET` | `/messages?senderId=&receiverId=&adId=` | `messageApi.js` |
| Send message | `POST` | `/messages` | `messageApi.js` |
| Chat users | `GET` | `/messages/chat-users?adId=&ownerId=` | `messageApi.js`, not currently used by screens |
| Mark messages read | `PUT` | `/messages/mark-read` | `messageApi.js` |
| Notifications | `GET` | `/notifications/:userId` | `notificationApi.js` |
| Mark notification read | `PUT` | `/notifications/read/:notificationId` | `notificationApi.js` |
| Clear notifications | `DELETE` | `/notifications/clear/:userId` | `notificationApi.js` |

## 10.5 Data Flow Example: Search

```mermaid
sequenceDiagram
    participant U as User
    participant S as SearchScreen
    participant C as categoryApi/adApi
    participant B as Backend API

    U->>S: Select category + filters
    S->>C: getCategoryFilters(categoryId)
    C->>B: GET /categories/filters/:id
    B-->>C: filter metadata
    C-->>S: filters
    U->>S: Tap search
    S->>C: searchAds(categoryId, filters)
    C->>B: GET /adds/category/:id?...
    B-->>C: ad results
    C-->>S: result list
    S-->>U: Render matching ads
```

## 10.6 Data Flow Example: Create Ad

```mermaid
sequenceDiagram
    participant U as User
    participant A as AddAdScreen
    participant F as adApi
    participant B as Backend API
    participant SS as Secure Store

    U->>A: Fill category, fields, location, images
    A->>SS: getCurrentUser / token
    A->>F: createAd(finalData, images)
    F->>SS: Read jwtToken
    alt No images
        F->>B: POST /adds with JSON body
    else Images present
        F->>B: POST /adds with multipart FormData
    end
    B-->>F: success or error
    F-->>A: response
    A-->>U: success alert and back navigation
```

## 10.7 Integration Characteristics

- JSON endpoints are handled through axios
- multipart upload uses native `fetch`
- backend responses often require client-side parsing
- some payloads are not normalized and may arrive as JSON strings or objects

That last point appears repeatedly in the code, especially for `images`, `fields`, and `location`.

---

# 11. Authentication and Security

## 11.1 Authentication Model

The app uses token-based authentication:

1. user logs in through `/login`
2. backend returns `token` and `user`
3. client stores both in Secure Store
4. axios interceptor adds `Authorization: Bearer <token>` to protected requests

## 11.2 Secure Local Storage

Authentication data is stored using `expo-secure-store`:

```js
await SecureStore.setItemAsync("jwtToken", response.data.token);
await SecureStore.setItemAsync("user", JSON.stringify(response.data.user));
```

This is stronger than plain AsyncStorage and appropriate for mobile tokens.

## 11.3 Logout

Logout clears the persisted session:

```js
await SecureStore.deleteItemAsync("jwtToken");
await SecureStore.deleteItemAsync("user");
```

## 11.4 Authorization Strategy

The app does not keep a global auth context. Instead:

- each protected screen calls `getCurrentUser()`
- if no user is available, the user is redirected to `Login`

This avoids overengineering but can lead to duplicated guard logic.

## 11.5 Practical Security Observations

### Strengths

- secure token persistence
- auth header injection is centralized
- protected flows perform runtime user validation
- user cannot message themselves from ad details

### Risks or Weaknesses

- `Config.js` currently forces production API usage even in development
- `android.usesCleartextTraffic` is enabled in `app.json`
- Android manifest includes broad permissions inherited from Expo prebuild, including some not visibly required by the current app
- no token refresh strategy is implemented
- no explicit expired-token handling or 401 interceptor behavior exists
- no backend-backed profile settings persistence yet

## 11.6 Special Runtime Workaround

`authApi.js` includes a defensive workaround around `SecureStore.getItemAsync("user")`, including a timeout race and a special object return when local storage appears to hang. This is documented in comments as a workaround for Android 11 and Bluestacks behavior.

---

# 12. State Management

## 12.1 Current Approach

State management is entirely hook-based.

Primary tools:

- `useState`
- `useEffect`
- `useCallback`
- `useFocusEffect`
- route params

## 12.2 Where State Lives

| State Type | Location |
| --- | --- |
| auth token | Expo Secure Store |
| current user | Expo Secure Store, then screen-local state |
| screen loading | local component state |
| search filters | local component state in search/category screens |
| dynamic form fields | local component state in Add Ad screen |
| messages | local component state in Chat screen |
| notifications | local component state in Notifications screen |

## 12.3 Advantages

- low complexity
- easy onboarding for small teams
- no external state library overhead
- good fit for a screen-oriented app

## 12.4 Tradeoffs

- repeated auth checks across screens
- repeated parsing logic for backend payloads
- no shared caching
- no optimistic invalidation model across screens
- screen refresh behavior depends on manual re-fetches

## 12.5 Candidate Future Evolution

If the app grows, a future architecture might add:

- React Context for auth/session
- TanStack Query for server-state caching
- a small utility layer for parsing `images`, `fields`, and `location`

---

# 13. Error Handling

## 13.1 Current Pattern

Error handling is pragmatic and user-facing:

- API helpers throw backend payloads or messages
- screens catch errors and show `Alert.alert`
- some background operations fail silently to avoid disrupting UX

## 13.2 Examples

| Area | Error Handling Behavior |
| --- | --- |
| Login/Register | Show alert with backend or generic message |
| Protected screens | Redirect to login when user is absent |
| Category and search fetches | Show generic load/search failure alerts |
| Chat polling | Silent failure to avoid repeated alert spam |
| Location services | Permission-denied and fetch-failure alerts |
| Ad post/update | Alert includes serialized error details when available |

## 13.3 Strengths

- users get immediate feedback
- loading states prevent duplicate actions
- silent polling failures improve chat usability

## 13.4 Limitations

- no centralized error logging or telemetry
- alerts are generic in several flows
- errors are not typed or normalized
- there is no offline-mode handling
- no retry UI pattern except user-initiated refresh

## 13.5 Recommendation

Introduce an error utility with:

- standardized user messages
- developer logging
- optional Sentry or similar observability
- explicit handling for 401, timeout, network unavailable, and validation errors

---

# 14. Performance Considerations

## 14.1 Positive Practices Already Present

- `FlatList` is used for long collections such as categories, ads, messages, and notifications
- pagination parameters are supported in `getAdsByUser`, though screens currently fetch broad result sets
- activity indicators and modal-based UX keep flows responsive
- optimistic message insertion improves chat send latency

## 14.2 Performance Hotspots

### Repeated JSON Parsing

Multiple screens re-parse values that may be strings or objects:

- `item.images`
- `item.location`
- `ad.fields`

This adds duplication and parsing overhead.

### Chat Polling

The chat screen polls every 3 seconds:

- simple to implement
- reliable enough for small scale
- potentially wasteful for battery and backend load at scale

### Image Upload Handling

Ad upload logic includes local file fetches and FormData preparation, which can be memory-intensive on lower-end devices.

### Lack of Shared Cache

Categories, current user, and other frequently used data are re-fetched per screen rather than cached centrally.

## 14.3 Mobile-Specific Considerations

- location permissions can delay perceived responsiveness
- image upload performance depends on device and network quality
- large image arrays may increase memory use if not compressed or resized upstream

## 14.4 Recommended Optimizations

- extract reusable parsing helpers
- introduce server-state caching
- replace polling chat with WebSocket or Socket.IO
- add image compression and upload progress indicators
- debounce search and location queries more systematically

---

# 15. Development Workflow

## 15.1 Local Development Commands

Defined in `package.json`:

| Command | Purpose |
| --- | --- |
| `npm start` or `expo start` | Start Expo dev server |
| `npm run android` | Run Android native build through Expo |
| `npm run ios` | Run iOS build through Expo |
| `npm run web` | Launch Expo web target |

## 15.2 Typical Developer Flow

1. install dependencies with `npm install` or `yarn`
2. start Expo with `npm start`
3. run on Android emulator, physical device, or Expo dev client
4. use backend APIs already provisioned for the web app
5. test flows such as login, browse, create ad, and messaging

## 15.3 Configuration Files That Shape Development

| File | Impact |
| --- | --- |
| `app.json` | Expo runtime, permissions, plugin, app ID, splash, package name |
| `eas.json` | Build profile behavior |
| `babel.config.js` | NativeWind and Reanimated support |
| `tailwind.config.js` | CSS utility discovery |
| `src/Config.js` | Backend endpoint selection |

## 15.4 Important Workflow Caveat

Because `src/Config.js` currently always returns `ENV.prod`, developers may unintentionally test against production services unless they modify the configuration. This is one of the most important operational details in the repository.

---

# 16. Build and Deployment Process

## 16.1 Expo and EAS Setup

`eas.json` defines three build profiles:

| Profile | Purpose | Output |
| --- | --- | --- |
| `development` | Internal development client | dev client |
| `preview` | Internal preview distribution | Android APK |
| `production` | Production release | Android App Bundle |

## 16.2 Android Build Pipeline

The app has a generated Android project under `android/`. Important details include:

- package name: `com.desiconnect.mobile`
- version code: `1`
- Hermes enabled
- new architecture enabled
- portrait orientation
- edge-to-edge UI enabled

## 16.3 Android Manifest Highlights

Key manifest settings:

- location permissions for location-aware search and ad posting
- internet permission for API communication
- `windowSoftInputMode="adjustResize"` for better keyboard handling
- splash theme integration

## 16.4 iOS Build Status

`app.json` includes iOS configuration, but there is no `ios/` directory in the repository snapshot. This indicates:

- iOS is conceptually supported by Expo config
- native iOS prebuild output has not been committed in this snapshot

## 16.5 Deployment Implications

The build model is well suited to quick internal APK distribution, iterative preview releases, and later production publication via app bundle.

---

# 17. Testing Strategy

## 17.1 Repository Reality

No automated test suite is present in this repository snapshot.

There are no visible:

- unit tests
- integration tests
- end-to-end tests
- lint scripts
- type checks
- CI pipelines

## 17.2 Implied Current Strategy

The project likely depends primarily on manual QA and exploratory testing across device targets.

Core flows that should be manually tested:

| Feature Area | Key Test Scenarios |
| --- | --- |
| Authentication | valid login, invalid login, registration, logout, token reuse |
| Home and discovery | category fetch, location search, current location permission handling |
| Search | category switching, filter rendering, empty results, backend query correctness |
| Category browsing | list loading, filter application, no-results states |
| Ad details | image rendering, dynamic detail parsing, phone/email/map/chat actions |
| Ad posting | category fields, image selection, location selection, create success/failure |
| Ad editing | prefill behavior, field updates, image changes, save success |
| My Ads | status filtering, refresh, edit, delete |
| Chat | polling, sending, optimistic updates, read receipts |
| Notifications | read state changes, clear all, redirect navigation |

## 17.3 Recommended Automated Testing Roadmap

### Unit Tests

- API helper behavior
- payload parsing helpers
- auth storage utilities

### Component Tests

- dynamic filter rendering
- Add Ad dynamic field rendering
- profile and notifications empty states

### End-to-End Tests

- login to ad browsing
- create ad flow
- edit ad flow
- chat send/read path

Recommended tooling:

- Jest
- React Native Testing Library
- Detox or Maestro

---

# 18. Challenges and Solutions

## 18.1 Reusing an Existing Backend

### Challenge

The backend already existed, so the mobile app had to align with established API shapes, naming conventions, and payload quirks.

### Solution

The codebase uses thin adapters and screen-side parsing rather than trying to redesign backend contracts inside the app.

## 18.2 Dynamic Category Forms

### Challenge

A classifieds platform often requires different form fields by category.

### Solution

`getFieldsByCategory` loads field metadata and `AddAdScreen` renders controls dynamically based on backend-supplied field definitions.

This is one of the strongest architectural decisions in the app because it preserves parity with the web application without hardcoding each marketplace vertical.

## 18.3 Dynamic Search Filters

### Challenge

Search filters vary by category.

### Solution

The mobile app requests filter metadata from `/categories/filters/:categoryId` and builds the UI dynamically in both `CategoryScreen` and `SearchScreen`.

## 18.4 File Upload Behavior

### Challenge

React Native multipart handling can be inconsistent across environments, especially when pairing Expo image assets with backend upload endpoints.

### Solution

`adApi.js` uses a split strategy:

- pure JSON request when there are no images
- native `fetch` and `FormData` when images are present

The comments indicate this was implemented to work around Android and Expo upload issues.

## 18.5 Secure Store Reliability

### Challenge

Comments in `authApi.js` show that Secure Store occasionally hung in Android 11 and Bluestacks environments.

### Solution

The team added:

- a timeout race
- warning instrumentation
- fallback guest continuation in the home screen

## 18.6 Incomplete Backend Filter Support

### Challenge

Category filters appear partially supported by backend APIs.

### Solution

`CategoryScreen` includes client-side filtering as a temporary fallback until the backend fully supports that search path.

## 18.7 Mobile-Web Parity

### Challenge

The mobile experience needed to replicate web functionality while still feeling native.

### Solution

The implementation mirrors the web product at the workflow level:

- shared categories
- shared ad records
- shared field definitions
- shared filters
- shared notifications
- shared messaging model

At the same time, the UI adapts for mobile using cards, bottom sheets, quick actions, and direct device integrations.

---

# 19. Engineering Contributions

## 19.1 Backend Reuse Strategy

A major engineering contribution of this project is architectural reuse. The app did not fork business logic into a separate mobile backend. Instead, it successfully positioned the mobile app as a new client over the same core platform.

## 19.2 Dynamic Metadata-Driven UI

Two especially important contributions stand out:

- backend-driven posting fields
- backend-driven search filters

This makes the mobile app significantly easier to evolve as categories change on the server.

## 19.3 Mobile Integration Work

The repository demonstrates practical mobile engineering in:

- secure token storage
- image gallery integration
- location search and current-location support
- native actions for call, email, and maps
- chat polling with optimistic updates

## 19.4 Marketplace UX Adaptation

The project adapts web functionality into mobile-first flows rather than copying web layouts directly. Examples include:

- hero search on the landing page
- modal category pickers
- chip-based filter selectors
- bottom action bar on ad details
- compact profile insights cards

## 19.5 Operational Pragmatism

The codebase shows evidence of solving real runtime problems:

- Secure Store hang workaround
- multipart upload fallback logic
- selective auth gating
- defensive parsing of inconsistent payloads

These are valuable engineering contributions because they represent the hardening required to move from a concept to a usable mobile product.

---

# 20. Future Improvements

## 20.1 Architecture

- add a global auth/session context
- adopt a server-state library such as TanStack Query
- centralize parsing and API response normalization
- move screen auth checks into protected navigators or wrapper components

## 20.2 API and Backend Alignment

- complete backend support for all filter paths so client-side fallback logic can be removed
- standardize backend payload formats for `images`, `location`, and `fields`
- add token refresh and standardized 401 handling

## 20.3 Messaging

- replace polling with real-time sockets
- add conversation list or inbox screen using `getChatUsers`
- support typing indicators, delivery states, and pagination

## 20.4 Profile and Settings

- connect settings screen to real backend endpoints
- implement account deletion via secure server-side workflow
- support profile photo editing

## 20.5 Search and Discovery

- finish home-to-search location handoff
- support saved searches and favorites
- add sorting options and geospatial relevance ranking

## 20.6 Media and Uploads

- compress and resize images before upload
- show upload progress
- allow editing existing image sets during ad update

## 20.7 Code Quality

- remove dead or unused assets and dependencies if no longer needed
- decide whether `expo-router` is needed
- remove or archive `AddAdScreen_backup.js`
- add automated tests, linting, and CI

## 20.8 Security

- disable cleartext traffic except where explicitly required for development
- reduce unnecessary Android permissions
- add secure logout on token expiration

---

# 21. Conclusion

DesiConnect Mobile is a practical, screen-driven mobile frontend built to extend an existing classifieds web platform into a native mobile channel. Its biggest architectural strength is its disciplined reuse of the backend ecosystem already powering the web app. Rather than duplicating domain logic, the mobile client consumes shared APIs, dynamic category metadata, server-owned notifications, and common ad records.

From a software architecture perspective, the codebase is intentionally lightweight:

- a single navigator
- a shared HTTP client
- feature-level API wrappers
- hook-based local state
- selective secure persistence

That simplicity makes the app easy to understand and reasonably fast to extend. The most significant engineering achievements are the metadata-driven form and filter systems, the mobile adaptation of marketplace workflows, and the pragmatic handling of real-world platform issues such as Secure Store instability and multipart upload behavior.

The repository also shows clear next-step opportunities. Centralized session management, improved test coverage, stronger response normalization, live chat transport, and completion of settings persistence would all raise maintainability and product maturity. Even so, the project already demonstrates a credible and functional mobile replication of the original web application, anchored to the same backend and adapted thoughtfully for mobile usage patterns.

---

# Appendix A. Important File Reference Catalog

| File | Explanation |
| --- | --- |
| `App.js` | App shell entrypoint that mounts status bar and navigation |
| `index.js` | Registers the root component for Expo |
| `app.json` | Defines app identity, permissions, splash, icons, plugins, package IDs |
| `eas.json` | Build profiles for internal preview and production |
| `babel.config.js` | Enables Expo Babel preset, NativeWind, and Reanimated |
| `tailwind.config.js` | Declares utility scanning targets |
| `global.css` | Imports Tailwind layers for NativeWind |
| `src/Config.js` | Central environment URL config for API and image hosts |
| `src/navigation/AppNavigator.js` | Main route graph |
| `src/api/axiosInstance.js` | Shared request client with auth interceptor |
| `src/api/authApi.js` | Authentication and local session management |
| `src/api/adApi.js` | Ad listing, CRUD, upload, and search API access |
| `src/api/categoryApi.js` | Category retrieval and filter metadata |
| `src/api/categoryFieldApi.js` | Dynamic form metadata retrieval |
| `src/api/messageApi.js` | Chat API wrapper |
| `src/api/notificationApi.js` | Notification API wrapper |
| `src/components/MapModal.js` | Reusable location search and current-location modal |
| `src/screens/HomeScreen.js` | Landing and discovery screen |
| `src/screens/LoginScreen.js` | Login form |
| `src/screens/RegisterScreen.js` | Registration form |
| `src/screens/CategoryScreen.js` | Category browse and filters |
| `src/screens/SearchScreen.js` | Search and filter UI |
| `src/screens/AdDetailsScreen.js` | Listing details and seller engagement |
| `src/screens/AddAdScreen.js` | New/edit listing form |
| `src/screens/ProfileScreen.js` | User dashboard and profile summary |
| `src/screens/ProfileSettingsScreen.js` | Settings UI shell |
| `src/screens/MyAdsScreen.js` | User ad management screen |
| `src/screens/ChatScreen.js` | Ad-specific messaging screen |
| `src/screens/NotificationsScreen.js` | User notifications inbox |
| `src/screens/AddAdScreen_backup.js` | Backup artifact not referenced by navigation |
| `android/app/build.gradle` | Android application build config |
| `android/app/src/main/AndroidManifest.xml` | Android permissions and activity definitions |
| `android/app/src/main/java/com/desiconnect/mobile/MainActivity.kt` | Android activity bootstrap |
| `android/app/src/main/java/com/desiconnect/mobile/MainApplication.kt` | Android app initialization and React host setup |
| `assets/map.html` | Standalone map artifact not currently wired into active source code |

---

# Appendix B. How the Mobile UI Replicates the Existing Web Application

The repository strongly indicates that mobile parity was achieved by mirroring backend-driven workflows rather than pixel-for-pixel duplication.

## Shared Functional Parity

- same login and registration backend
- same categories endpoint
- same category-specific ad listings
- same dynamic filters
- same ad detail model
- same posting and editing payload structure
- same messaging and notifications endpoints

## Mobile Adaptation Choices

| Web-like Capability | Mobile Adaptation |
| --- | --- |
| Category browsing | Two-column touch-friendly grid |
| Search sidebar filters | Full-screen modal filter sheet |
| Listing details page | Scrollable page with bottom action bar |
| Posting form | Progressive vertical form with modal category and location selection |
| Seller contact | Direct phone, email, map, and chat buttons |
| Profile dashboard | Compact summary cards and ad list |

## Conclusion on Replication Strategy

The mobile app does not duplicate the web frontend code. Instead, it reproduces the same backend-backed product capabilities in a mobile-native interaction model. That is the correct architectural approach for a project of this type.

---

# Appendix C. Suggested PDF Export Notes

For PDF export, keep the following settings:

- page size: A4 or Letter
- include table of contents if supported by Markdown-to-PDF tooling
- keep Mermaid rendering enabled
- preserve monospace formatting for endpoints and code snippets
- keep screenshot placeholders until real device captures are inserted
