# 🎵 Letterboxd-Style Music Discovery App

## 1. Project Overview

This project is a **music discovery & social cataloging app**, inspired by **Letterboxd**, but for **music** instead of movies.

Users can:
- Discover **albums, artists, tracks**
- Browse music through **categories, genres, moods**
- **Rate, review, save, and categorize** albums/artists
- Build a personal music profile
- Explore what other users are listening to

The app uses the **Spotify Web API** as the primary data source.

---

## 2. Core Concept

**Letterboxd → Movies**  
**This App → Music (Albums-first)**

Main focus:
- Albums > Artists > Tracks
- Editorial + community-driven discovery
- Clean, minimal UI
- Social + personal library hybrid

---

## 3. Main Entities

### 🎧 Album
- Spotify Album ID
- Title
- Artist(s)
- Release date
- Genres
- Cover image
- Track list
- Spotify link

User interactions:
- ⭐ Rating (1–5 or 1–10)
- 📝 Review
- ❤️ Like / Save
- 📂 Add to lists (e.g. “All-time favorites”)

---

### 🎤 Artist
- Spotify Artist ID
- Name
- Genres
- Popularity
- Albums
- Top tracks

User interactions:
- Follow artist
- See community reviews
- Artist-based recommendations

---

### 🎵 Track (Optional / Secondary)
- Spotify Track ID
- Duration
- Preview URL
- Album reference

---

## 4. Categories & Discovery

### 📚 Categories (Like Letterboxd Lists)
Examples:
- Genres (Rock, Jazz, Hip-Hop, Electronic)
- Moods (Chill, Sad, Energetic)
- Eras (90s, 2000s, 2010s)
- User-created lists
- Editorial collections

---

### 🔍 Discovery Features
- Similar artists (Spotify recommendations)
- Albums similar to another album
- Genre-based exploration
- Popular this week
- Recently released
- Hidden gems (low popularity score)

---

## 5. Social Features

- User profiles
- Followers / following
- Activity feed:
  - Rated albums
  - New reviews
  - New lists
- See what friends are listening to
- Comment on reviews (optional)

---

## 6. Spotify API Usage

### Required Spotify Endpoints
- Search (albums, artists)
- Artist details
- Artist albums
- Album details
- Recommendations
- Audio features (optional)
- Genres & popularity

### Notes
- Spotify is **read-only**
- No music playback required
- App focuses on **metadata + discovery**

---

## 7. Tech Stack (Suggested)

### Frontend
- React / Next.js
- Tailwind CSS
- Spotify-style minimal UI
- Album-focused grid layout

### Backend
- Node.js / Express or Next.js API routes
- Spotify Web API integration
- User authentication (JWT / OAuth)

### Database
- PostgreSQL or MongoDB
- Store:
  - Users
  - Reviews
  - Ratings
  - Lists
  - Saved albums/artists

---

## 8. MVP Scope

### Phase 1 (Core)
- Spotify search
- Album & artist pages
- User ratings
- Reviews
- Save albums

### Phase 2 (Social)
- Follow users
- Activity feed
- Lists & categories

### Phase 3 (Advanced)
- Recommendation engine
- Audio feature analysis
- Personalized discovery

---

## 9. Design Philosophy

- Clean & minimal
- Album art centered design
- No clutter
- Focus on exploration & taste curation

---

## 10. Goal

Create a **Letterboxd-like experience for music lovers**  
where users can **track, discover, and express their musical taste**.

Spotify provides the data,  
users provide the soul.
