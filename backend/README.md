# Backend Çalıştırma

Bu Django projesi `backend` klasöründe bulunuyor ve şu adımlarla çalıştırılabilir:

1. Sanal ortamı oluşturun ve aktifleştirin:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # macOS/Linux
   # veya Windows için: venv\Scripts\activate
   ```
2. Gereksinimleri yükleyin:
   ```bash
   pip install -r requirements.txt
   ```
3. Veritabanı migrasyonlarını uygulayın:
   ```bash
   python manage.py migrate
   ```
4. Gerekirse test verisi yüklemek için:
   ```bash
   python load_sample_data.py
   ```
5. Geliştirme sunucusunu başlatın:
   ```bash
   python manage.py runserver
   ```

Sunucu `http://localhost:8000` adresinde çalışacak ve tüm API uç noktaları `/api/` altında kullanılabilir.