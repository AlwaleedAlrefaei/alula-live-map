# AlUla Live Map 🗺️

A React web application for discovering events, heritage sites, and hidden gems in **AlUla, Saudi Arabia**.

## 📋 Project Overview

AlUla Live Map helps visitors discover where events and attractions are happening in AlUla. The app shows users what is happening, where it is happening, when it starts, and how to get there — all through one interactive map-based experience.

### Problem Solved

Event and place information in AlUla is scattered across several websites, social media posts, and map apps. AlUla Live Map combines everything into a single, intuitive web application.

## ✨ Features

- **Interactive Map** — Google Maps embed showing AlUla with color-coded category pins
- **Events Feed** — Browse all upcoming events with search, sort (date/price/name), and category filters
- **Places Browser** — Explore heritage sites, nature spots, restaurants, and shopping areas
- **Event Details** — Full event pages with venue info, pricing, live weather data, and Google Maps directions
- **User Authentication** — Firebase Email/Password authentication (sign in & register with form validation)
- **Routing** — React Router (`HashRouter`) gives every page its own URL (e.g. `#/events/3`), so Back/Forward and refresh work
- **Protected Routes** — Saved, Bookings and Profile pages are accessible only to authenticated users; others are redirected to Sign In
- **User Profile** — Signed-in users can see their account email and change their display name
- **Save & Plan** — Authenticated users can save/unsave events with a heart button
- **Next-Event Ticker** — A scrolling strip at the top of the Home page reminds visitors of the soonest upcoming event (click it to open the event; hover to pause)
- **Bookings with Clash Detection** — Signed-in users can book events; events that clash with a booking are **greyed out**, with a keep-or-swap option (see [Bookings & Clash Detection](#-bookings--clash-detection))
- **My Bookings** — A day-by-day itinerary with free time between events, total cost, a countdown to the next event, directions, and an **Add to calendar (.ics)** download
- **Admin Role** — Admin accounts can add and delete events from an `/admin` page (see [Admin Access](#-admin-access))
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
| Storage | Browser `localStorage` | Admin-edited events and each user's bookings |
| Calendar | iCalendar (`.ics`) file | Export bookings to Google / Outlook / Apple Calendar |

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

## 🧭 Pages & Routes

| URL | Page | Who can open it |
|-----|------|-----------------|
| `#/` | Home: next-event ticker, hero, category filter, map, upcoming events | Everyone |
| `#/events` | Events feed with search, sort, filters and booking summary | Everyone |
| `#/events/:id` | Event details, weather, directions, Book button | Everyone |
| `#/places` | Places to visit | Everyone |
| `#/login` | Sign in / Register | Everyone |
| `#/saved` | Saved (hearted) events | Signed-in users |
| `#/bookings` | My Bookings itinerary | Signed-in users |
| `#/profile` | Profile (change display name) | Signed-in users |
| `#/admin` | Manage events (add / delete / reset) | Admins only |

Logged-out visitors who open a protected page are sent to Sign In. Signed-in users who aren't admins are sent from `#/admin` back to Home.

## 🎫 Bookings & Clash Detection

The idea comes from scheduling apps: **Calendly** greys out busy time slots so you can't double-book, and conference agenda apps such as **Sched** and **Whova** flag sessions that overlap ones you've already added.

**When do two events clash?** (`src/bookingRules.js`)

1. Their times **overlap** (each event has a start time and a `duration` in minutes), or
2. They are at **different venues** and less than **30 minutes** apart, which isn't enough time to travel across AlUla. Events at the same venue can be back to back.

**What the user sees**

| State | Card | Button |
|-------|------|--------|
| Available | Normal | **Book spot** |
| Booked | Green outline, "✓ Booked" badge | **✓ Booked** (click to cancel) |
| Clashes with a booking | Greyed out (black & white, faded), note saying which booking it clashes with | **⚠ Time clash** |
| Already started | Faded, "Ended" badge | **Event ended** (disabled) |

- Clicking **⚠ Time clash** opens a dialog showing both events side by side on a small timeline, with **Keep my booking** or **Swap to this event**.
- Booking, cancelling and swapping each show a message with **Undo**.
- The detail page shows a banner when an event is booked or clashes, and map pins of clashing events are greyed out too.
- The Events page shows how many events are greyed out, with a **Hide clashing events** toggle.
- The Home page ticker says "You're going!" when the next event is one you've booked.

**Try it:** sign in, book **Maraya Concert Night** (11 Dec, 20:00–23:00), and **Old Town Lantern Night Walk** (11 Dec, 21:00) turns grey. Book **Old Town Heritage Walk** (13 Dec, ends 11:00) and **Oasis Farm Breakfast** (11:15 at another venue) turns grey because there are only 15 minutes to travel.

## 🔐 Admin Access

An admin is a normal Firebase account whose email is listed in `ADMIN_EMAILS` in `src/data.js`:

```js
export const ADMIN_EMAILS = ["admin@alulalivemap.com"];
```

When an admin signs in, they get an **Admin** badge next to their name, an **Admin** link in the navbar, and:

- an `#/admin` page with a form to **add** an event (title, category, venue, date, time, duration, price, coordinates, description) and a list of all events with **Delete** buttons
- **Reset to defaults**, which restores the original events from `src/data.js`
- a **Delete event** button on each event's detail page

The account `admin@alulalivemap.com` already exists in the team's Firebase project; ask the team lead for the password. To set up an admin in **your own** Firebase project, register that email on the Sign In page (or create it in Firebase Console → Authentication → Users), or put your own email in `ADMIN_EMAILS`.

## 📅 Event Data

The default event dataset in `src/data.js` (which admins can change from `#/admin`) covers the **2026–27 AlUla winter season** (December 2026 – January 2027) and includes 14 events across concerts, heritage, nature, food, festivals, exhibitions, and shopping:

| Date | Event | Venue |
|------|-------|-------|
| 11 Dec 2026 | Maraya Concert Night | Maraya Concert Hall |
| 11 Dec 2026 | Old Town Lantern Night Walk | AlUla Old Town |
| 13 Dec 2026 | Old Town Heritage Walk | AlUla Old Town |
| 13 Dec 2026 | Oasis Farm Breakfast | AlUla Oasis Farm |
| 18 Dec 2026 | Desert Dinner Under the Stars | Ashar Valley |
| 18 Dec 2026 | Hegra After Dark | Hegra (Mada'in Salih) |
| 20 Dec 2026 | Harrat Night Hike | Harrat Viewpoint |
| 20 Dec 2026 | Desert Stargazing Experience | Harrat Viewpoint |
| 26 Dec 2026 | AlUla Food Festival | AlUla Old Town Plaza |
| 2 Jan 2027 | Elephant Rock Sunset Tour | Jabal AlFil (Elephant Rock) |
| 8 Jan 2027 | AlJadidah Arts District Exhibition | AlJadidah Arts District |
| 15 Jan 2027 | Incense Road Cycling Rally | AlUla Cycling Track |
| 22 Jan 2027 | Souq AlUla Night Market | AlUla Old Town Souq |
| 29 Jan 2027 | Dadan Kingdom Archaeological Tour | Dadan Archaeological Site |

> Events are sample data for this course project. Dates, times, and prices are illustrative.
> The four events that share a day with another event are there on purpose, to show clash detection: book one and its pair is greyed out.

### Where data is stored

Events edited by the admin and each user's bookings are saved in the browser's `localStorage` (bookings are kept per Firebase user). This means admin changes are visible in that browser only; sharing them with every visitor would need a database such as Firestore. The admin check is also done in the browser, so it controls what the app shows rather than protecting data on a server.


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
│   │   ├── TickerTape.js / TickerTape.css       ← Home page "next event" ticker
│   │   ├── BookButton.js / BookButton.css       ← Book / Booked / Time clash button
│   │   ├── ConflictDialog.js                    ← Keep-or-swap clash dialog
│   │   ├── Toast.js / Toast.css                 ← Pop-up messages with Undo
│   │   ├── MapComponent.js / MapComponent.css   ← (not used yet)
│   │   └── PlacesSearch.js / PlacesSearch.css   ← (not used yet)
│   ├── pages/
│   │   ├── HomePage.js / HomePage.css
│   │   ├── EventsPage.js / EventsPage.css
│   │   ├── PlacesPage.js
│   │   ├── DetailPage.js / DetailPage.css
│   │   ├── LoginPage.js / LoginPage.css
│   │   ├── SavedPage.js / SavedPage.css
│   │   ├── BookingsPage.js / BookingsPage.css   ← My Bookings itinerary
│   │   ├── AdminPage.js / AdminPage.css         ← Add / delete events (admins only)
│   │   └── ProfilePage.js       ← uses LoginPage.css
│   ├── firebase.js          ← Firebase configuration (values from .env)
│   ├── AuthContext.js        ← Authentication context provider (+ isAdmin)
│   ├── EventsContext.js      ← Event list shared by all pages (admin edits it)
│   ├── BookingsContext.js    ← The signed-in user's bookings
│   ├── bookingRules.js       ← Clash rules, date formatting, .ics export
│   ├── data.js               ← Default events, categories, admin emails
│   ├── usePlacePhotos.js     ← Google Places photo loader hook
│   ├── googleMapsConfig.js   ← Reads the Google Maps key from .env (+ map settings)
│   ├── App.js / App.css       ← Routes, ProtectedRoute, AdminRoute and saved-events state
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
