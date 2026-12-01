# AlUla Live Map 🗺️

A React web application for discovering events, heritage sites, and hidden gems in **AlUla, Saudi Arabia**.

## 📋 Project Overview

AlUla Live Map helps visitors discover where events and attractions are happening in AlUla. The app shows users what is happening, where it is happening, when it starts, and how to get there — all through one interactive map-based experience.

### Problem Solved

Event and place information in AlUla is scattered across several websites, social media posts, and map apps. AlUla Live Map combines everything into a single, intuitive web application.

## ✨ Features

- **Interactive Map** — Google Maps embed showing AlUla with color-coded category pins
- **Real Venue Photos** — Event cards pull live photos of each venue from the Google Places API
- **Events Feed** — Browse all upcoming events with search, sort (date/price/name), and category filters
- **Places Browser** — Explore heritage sites, nature spots, restaurants, and shopping areas
- **Event Details** — Full event pages with venue info, pricing, live weather data, and Google Maps directions
- **User Authentication** — Firebase Email/Password authentication (sign in & register with form validation)
- **Routing** — React Router (`HashRouter`) gives every page its own URL (e.g. `#/events/3`), so Back/Forward and refresh work
- **Protected Routes** — Saved and Profile pages are accessible only to authenticated users; others are redirected to Sign In
- **User Profile** — Signed-in users can see their account email and change their display name
- **Save & Plan** — Authenticated users can save/unsave events with a heart button
- **Weather API Integration** — Live weather data fetched from Open-Meteo API for each venue
- **Responsive Design** — Works on desktop, tablet, and mobile screens
- **Accessible** — Semantic HTML, ARIA labels, alt text on images, keyboard navigation

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 (Create React App 5) | Component-based UI |
| Routing | React Router 6 (`HashRouter`) | Page URLs and protected routes |
| Styling | CSS (custom) | Responsive design with dark theme |
| Authentication | Firebase Auth (v11) | Email/Password sign in & registration |
| Maps | Google Maps Embed API | Interactive AlUla map |
| Photos | Google Places API (Maps JavaScript API) | Real venue photos for each event |
| Weather API | Open-Meteo | Live weather data (free, no API key) |
| Navigation | Google Maps Directions | External directions links |

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/AlwaleedAlrefaei/alula-live-map.git

# Navigate to project directory
cd alula-live-map

# Install dependencies
npm install

# Create your environment file and add your API keys
cp .env.example .env

# Start the development server
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000).

### API Keys

The app reads all its keys from a `.env` file, which is git-ignored and never committed. Copy `.env.example` to `.env` and fill in your keys, then restart `npm start`. Without it, login and maps won't work. In the Google Cloud Console, enable the **Maps Embed API**, **Maps JavaScript API**, and **Places API**. The Firebase values come from Firebase Console → Project Settings → Your Apps.

## 📅 Event Data

The event dataset in `src/data.js` covers the **2026–27 AlUla winter season** (December 2026 – January 2027) and includes 10 events across concerts, heritage, nature, food, festivals, exhibitions, and shopping:

| Date | Event | Venue |
|------|-------|-------|
| 11 Dec 2026 | Maraya Concert Night | Maraya Concert Hall |
| 13 Dec 2026 | Old Town Heritage Walk | AlUla Old Town |
| 18 Dec 2026 | Hegra After Dark | Hegra (Mada'in Salih) |
| 20 Dec 2026 | Desert Stargazing Experience | Harrat Viewpoint |
| 26 Dec 2026 | AlUla Food Festival | AlUla Old Town Plaza |
| 2 Jan 2027 | Elephant Rock Sunset Tour | Jabal AlFil (Elephant Rock) |
| 8 Jan 2027 | AlJadidah Arts District Exhibition | AlJadidah Arts District |
| 15 Jan 2027 | Incense Road Cycling Rally | AlUla Cycling Track |
| 22 Jan 2027 | Souq AlUla Night Market | AlUla Old Town Souq |
| 29 Jan 2027 | Dadan Kingdom Archaeological Tour | Dadan Archaeological Site |

> Events are sample data for this course project. Dates, times, and prices are illustrative.


## 📁 Project Structure

```
alula-live-map/
├── images/                   ← README screenshots
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js / Navbar.css
│   │   ├── Footer.js / Footer.css
│   │   ├── EventCard.js / EventCard.css
│   │   ├── CategoryBar.js / CategoryBar.css
│   │   ├── MapComponent.js / MapComponent.css   ← (not used yet)
│   │   └── PlacesSearch.js / PlacesSearch.css   ← (not used yet)
│   ├── pages/
│   │   ├── HomePage.js / HomePage.css
│   │   ├── EventsPage.js / EventsPage.css
│   │   ├── PlacesPage.js
│   │   ├── DetailPage.js / DetailPage.css
│   │   ├── LoginPage.js / LoginPage.css
│   │   ├── SavedPage.js / SavedPage.css
│   │   └── ProfilePage.js       ← uses LoginPage.css
│   ├── firebase.js          ← Firebase configuration (values from .env)
│   ├── AuthContext.js        ← Authentication context provider
│   ├── data.js               ← Events and places dataset
│   ├── usePlacePhotos.js     ← Google Places photo loader hook
│   ├── googleMapsConfig.js   ← Reads the Google Maps key from .env (+ map settings)
│   ├── App.js / App.css       ← Routes, ProtectedRoute and saved-events state
│   └── index.js
├── .env.example              ← Template for API keys
├── package.json
└── README.md
```

## 📸 Screenshots

### Home Page — Hero & Map
The landing page features a hero section, category filters, and an interactive Google Map of AlUla with color-coded event pins.

![Home page with hero, category filters and AlUla map](images/Screenshot_1.png)

### Events Feed
A searchable, sortable, and filterable list of all upcoming events.

![Events feed with search, sort and category filters](images/Screenshot_2.png)

### Event Details
Each event shows full details including description, venue, pricing, live weather data, and Google Maps directions.

![Event detail page with venue map and live weather](images/Screenshot_3.png)

### Authentication (Firebase)
Sign in / Register forms with real-time validation. Powered by Firebase Email/Password authentication.

![Sign in form](images/Screenshot_4.png)

### Saved Events (Protected Route)
Authenticated users can save events and view them in a personal collection. Unauthenticated users see a sign-in prompt.

![Saved events page for a signed-in user](images/Screenshot_5.png)

## 🏗️ Deployment (GitHub Pages)

```bash
npm install gh-pages --save-dev
npm run deploy
```

## 👥 Team Members

| Member | Role | Responsibilities |
|--------|------|-----------------|
| **Alwaleed** (Team Lead) | Full-Stack Lead & PM | System architecture, React setup, Firebase integration, GitHub workflow |
| **Fahad** | Frontend & Map Developer | Map interface, event feed, filters, UI components, testing |
| **Saud** | Data & UX Designer | Event dataset, mockups, saved events feature, user testing |

## 🎓 Course Info

**King Abdulaziz University** — Faculty of Computing & Information Technology

CPIT-405 Internet Applications — December 2026

## 📄 License

This project is for educational purposes.
