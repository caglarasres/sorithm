# 🎵 Music Discovery App

Spotify tabanlı müzik keşfi ve sosyal kataloglama uygulaması (Letterboxd tarzı).

## Proje Yapısı

```
music/
├── frontend/          # React + TypeScript + Vite
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── api/
│       ├── store/
│       ├── types/
│       └── styles/
│
└── backend/           # Django + Django REST Framework
    └── music/
        ├── models.py
        ├── views.py
        ├── serializers.py
        └── urls.py
```

## Teknolojiler

### Frontend
- **React** 18 - UI framework
- **TypeScript** - Type safety
- **Vite** - Modern bundler
- **Zustand** - State management
- **React Router** - Routing
- **Axios** - HTTP client

### Backend
- **Django** 6.0 - Web framework
- **Django REST Framework** - API framework
- **PostgreSQL/SQLite** - Database
- **Spotify Web API** - Music data source

## Kurulum

### Backend Kurulumu

```bash
cd backend
python -m venv venv
source venv/bin/activate  # macOS/Linux
# venv\Scripts\activate  # Windows

pip install -r requirements.txt

# Migrasyonlar
python manage.py migrate

# Admin kullanıcısı oluştur
python manage.py createsuperuser

# Sunucuyu başlat
python manage.py runserver
```

Backend `http://localhost:8000` adresinde çalışacak.

### Frontend Kurulumu

```bash
cd frontend
npm install

# Geliştirme sunucusunu başlat
npm run dev
```

Frontend `http://localhost:5173` adresinde açılacak.

## API Endpoints

### Albums
- `GET /api/albums/` - Tüm albümleri listele
- `GET /api/albums/{id}/` - Albüm detayını getir
- `GET /api/albums/popular/` - En popüler albümleri getir
- `GET /api/albums/recent/` - Son yayınlanan albümleri getir
- `GET /api/albums/highest_rated/` - En yüksek puanlı albümleri getir

### Artists
- `GET /api/artists/` - Tüm sanatçıları listele
- `GET /api/artists/{id}/` - Sanatçı detayını getir
- `GET /api/artists/{id}/albums/` - Sanatçının albümlerini getir

### Ratings & Reviews
- `GET /api/ratings/` - Kullanıcının puanlarını getir
- `POST /api/ratings/` - Albüme puan ver
- `GET /api/reviews/` - İncelelemeleri getir
- `POST /api/reviews/` - Albümü inceele

### User Management
- `GET /api/users/` - Tüm kullanıcıları listele
- `GET /api/users/{username}/` - Kullanıcı profilini getir
- `POST /api/users/{username}/follow/` - Kullanıcıyı takip et
- `POST /api/users/{username}/unfollow/` - Takibi bırak

## Temel Özellikleri

✅ Album keşfi ve arama  
✅ Albümlere puan ve yorum  
✅ Kullanıcı profilleri ve takip sistemi  
✅ Kişisel liste oluşturma  
✅ Albüm kaydetme/favorileme  
✅ Sanatçı ve albüm filtreleme  

## Admin Paneli

Django admin paneline erişmek için:
- URL: `http://localhost:8000/admin/`
- Kullanıcı adı: `admin`
- Şifre: `admin123`

## Sonraki Adımlar

- [ ] Spotify API entegrasyonu
- [ ] Kullanıcı kimlik doğrulama (JWT)
- [ ] Aktivite feed'i
- [ ] Gelişmiş filtreleme ve öneriler
- [ ] Sosyal özellikler (likes, comments)
- [ ] Playlist yönetimi
- [ ] Tema desteği

## Lisans

MIT
