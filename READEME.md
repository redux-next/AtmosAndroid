# Atmos ☁️

### A Beautiful, Animated Weather Experience for Android

Atmos is a modern weather application built with **React Native, Expo, and TypeScript**. It combines real-time weather information with immersive, weather-responsive animations and a clean mobile-first interface.

From glowing sunshine and drifting clouds to animated rainfall, snowfall, and thunderstorms, Atmos transforms everyday weather updates into a visual experience.

---

## ✨ Features

### 🌤️ Real-Time Weather
- Current temperature and weather conditions.
- Feels-like temperature.
- Humidity and atmospheric pressure.
- Wind speed and direction.
- Visibility and UV index.
- Cloud coverage and precipitation.
- Last weather update information.

### 🌍 Location & Search
- Search for cities and locations.
- Search suggestions powered by WeatherAPI.com.
- GPS-based current location.
- Location-specific weather information.
- Support for multiple locations.

### 📅 Weather Forecast
- Multi-day weather forecasts.
- Daily maximum and minimum temperatures.
- Hourly temperature forecasts.
- Rain probability.
- Daily humidity and wind information.
- Sunrise and sunset times.
- Weather alerts when available.

### 🎨 Animated Weather Experience

Atmos features dynamic backgrounds that respond to actual weather conditions.

| Weather | Animation |
|---|---|
| ☀️ Sunny | Pulsating sun and ambient glow |
| 🌅 Morning | Warm atmospheric gradient |
| 🌇 Evening | Sunset-inspired background |
| 🌙 Night | Deep blue night atmosphere |
| ☁️ Cloudy | Slowly drifting cloud layers |
| 🌧️ Rain | Animated falling raindrops |
| ⛈️ Storm | Rain particles and lightning flashes |
| ❄️ Snow | Floating snow particles |
| 🌫️ Mist | Moving atmospheric fog |

### 📱 Mobile Experience
- Native Android application.
- Built using Expo and React Native.
- Responsive mobile interface.
- Smooth animated transitions.
- Pull-to-refresh weather updates.
- Celsius and Fahrenheit support.
- Android APK build support.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React Native | Mobile application framework |
| Expo | Android development and builds |
| TypeScript | Type-safe development |
| Expo Location | GPS and location access |
| Expo Linear Gradient | Weather background gradients |
| React Native Animated | Weather animations |
| Lucide React Native | Interface icons |
| WeatherAPI.com | Weather information and forecasts |
| Expo EAS Build | Android APK generation |

---

## 🏗️ Application Architecture

Atmos Android uses a lightweight API architecture.

```text
                  ATMOS ANDROID
                        |
                        |
              React Native + Expo
                        |
                        |
                  API Client
                        |
                        |
                 HTTPS Requests
                        |
                        |
              ATMOS NEXT.JS API
                        |
                        |
                  WEATHER API
                        |
                        |
                  WeatherAPI.com
```

**Important:** The Next.js API is a separate backend service. It can be deployed independently, but it is not included inside the Expo Android application.

The WeatherAPI key stays on the server and is never embedded in the Android APK.

### API Endpoints

| Endpoint | Description |
|---|---|
| `/api/weather?q={location}` | Current weather and forecast |
| `/api/search?q={query}` | Search for locations |

---

## 📂 Project Structure

```text
AtmosAndroid/
│
├── assets/
│   ├── icon.png
│   ├── adaptive-icon.png
│   └── splash-icon.png
│
├── src/
│   ├── components/
│   │   └── Atmosphere.tsx
│   │
│   ├── lib/
│   │   └── weather-api.ts
│   │
│   └── types/
│       └── weather.ts
│
├── App.tsx
├── app.json
├── eas.json
├── package.json
├── tsconfig.json
├── .env
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js (LTS recommended)
- npm
- Expo-compatible Android device or emulator
- Expo account for cloud builds
- WeatherAPI.com API key
- Atmos Next.js API deployed or running locally

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/AtmosAndroid.git

cd AtmosAndroid
```

Replace `YOUR_USERNAME` with your GitHub username.

### 2. Install Dependencies

```bash
npm install
```

Install Expo dependencies:

```bash
npx expo install expo-location expo-status-bar expo-linear-gradient react-native-svg react-native-safe-area-context
```

Install icons:

```bash
npm install lucide-react-native
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_ATMOS_API_URL=https://your-atmos-api-domain.com
```

Replace the URL with your deployed Next.js backend URL.

**For local Android Emulator testing:**

```env
EXPO_PUBLIC_ATMOS_API_URL=http://10.0.2.2:3000
```

**For a physical Android device:**

```env
EXPO_PUBLIC_ATMOS_API_URL=http://YOUR_MAC_LOCAL_IP:3000
```

Both the Mac and Android device must be connected to the same network.

> `EXPO_PUBLIC_` variables are included in the application bundle. Never put your WeatherAPI key or other private secrets in this file.

### 4. Configure the WeatherAPI Backend

The Next.js backend requires a WeatherAPI.com API key.

In the backend project, create or update `.env.local`:

```env
WEATHERAPI_KEY=YOUR_WEATHERAPI_KEY
WEATHER_FORECAST_DAYS=3
```

The backend should provide:

```text
/api/weather
/api/search
```

The Android app expects the weather endpoint to return WeatherAPI-compatible JSON and the search endpoint to return a location suggestion array.

### 5. Start the Backend

In a separate terminal:

```bash
cd /path/to/AtmosNextJS

npm install

npm run dev
```

The backend should be available at:

```text
http://localhost:3000
```

### 6. Start Atmos Android

Open another terminal:

```bash
cd AtmosAndroid

npx expo start --clear
```

Press:

```text
a
```

to open the Android Emulator.

You can also scan the Expo QR code using Expo Go on a compatible Android device.

---

## 📦 Building the Android APK

Atmos uses **Expo Application Services (EAS)** to generate installable Android builds.

### 1. Install EAS CLI

```bash
npm install -g eas-cli
```

### 2. Log in

```bash
eas login
```

### 3. Configure EAS

```bash
eas build:configure
```

### 4. Configure `eas.json`

```json
{
  "cli": {
    "version": ">= 16.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "autoIncrement": true
    }
  }
}
```

### 5. Generate APK

```bash
eas build --platform android --profile preview
```

EAS will handle the cloud build and Android signing process.

After successful completion, download the APK from the EAS build page.

### 6. Generate Production Build

For a production Android App Bundle:

```bash
eas build --platform android --profile production
```

The production profile generates an Android App Bundle by default, suitable for Google Play distribution.

---

## ⚙️ Android Configuration

The application uses the following Android identity:

| Configuration | Value |
|---|---|
| Application Name | Atmos |
| Package Name | `com.atmos.weather` |
| Platform | Android |
| Framework | Expo |
| Language | TypeScript |
| Version | 1.0.0 |
| Version Code | 1 |

These values are configured in `app.json`.

---

## 🔐 Security & Privacy

Atmos follows a backend-based API architecture.

- WeatherAPI credentials are stored on the backend.
- API secrets are not included in the Android application.
- Location access is requested only when needed for local weather.
- The app uses the configured backend URL to retrieve weather information.
- Avoid committing `.env`, `.env.local`, API keys, or signing credentials to GitHub.

For production, use HTTPS for all backend communication.

---

## 🧪 Development & Validation

Run the following commands before creating a release:

### TypeScript Validation

```bash
npx tsc --noEmit
```

### Expo Project Validation

```bash
npx expo-doctor
```

### Start with Cache Cleared

```bash
npx expo start --clear
```

### Create Android Preview APK

```bash
eas build --platform android --profile preview
```

---

## 🛣️ Roadmap

Potential future improvements:

- [ ] Weather animations with more detailed particle effects.
- [ ] Animated radar and precipitation maps.
- [ ] Interactive weather maps.
- [ ] Weather widgets for Android home screen.
- [ ] Weather notifications and severe-weather warnings.
- [ ] Saved cities and favorite locations.
- [ ] Weather history and trends.
- [ ] Air quality index.
- [ ] Sunrise and sunset visualizations.
- [ ] Improved offline experience.
- [ ] More advanced weather transitions.
- [ ] Additional accessibility and localization support.

---

## 🤝 Contributing

Contributions, ideas, and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the application.
5. Submit a pull request.

```bash
git checkout -b feature/your-feature-name

git add .

git commit -m "feat: add your feature"

git push origin feature/your-feature-name
```

---

## 📄 License

This project is currently provided for personal learning and development.

Add a `LICENSE` file before distributing the project under an open-source license.

---

## 👨‍💻 Developer

**GYANAM**

Full-Stack Developer · Android Developer · AI/ML Enthusiast

Building modern applications with a focus on user experience, technology, and practical problem-solving.

- GitHub: https://github.com/redux-next
- Portfolio: https://gyanamdev.vercel.app

---

<p align="center">

**Atmos — Experience the weather, beautifully.**

Made with React Native, Expo, and TypeScript.

</p>