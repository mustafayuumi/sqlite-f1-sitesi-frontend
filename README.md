# F1 2026

F1 2026 Grand Prix takvimini, antrenman/sıralama/yarış sonuçlarını ve pilot sezon profillerini gösteren HTML, CSS ve JavaScript frontend'i.

## Çalıştırma

Statik dosyaları bir HTTP sunucusu üzerinden açın. Örneğin proje klasöründe:

```bash
python3 -m http.server 5500
```

Ardından `http://localhost:5500` adresini açın. API varsayılan olarak 5000 portunda (`http://localhost:5000/api/v1`, yedek olarak `http://127.0.0.1:5000/api/v1`) beklenir. Başka bir API adresi kullanmak için `app.js` içindeki `API_BASES` listesini değiştirin.

Tarayıcının API'ye istek atabilmesi için frontend ve backend aynı origin'den sunulmalı veya backend frontend origin'ine CORS izni vermelidir.

## API endpointleri

Frontend, [backend](https://github.com/mustafayuumi/sqlite-f1-sitesi-backend) tarafından sunulan API yapısını kullanır. Takvim isteği 2026 sezonunu hedefler:

- `GET /api/v1/seasons/2026/grand-prix` — Grand Prix takvimi
- `GET /api/v1/grand-prix/{grand_prix_id}/sessions` — Grand Prix seansları
- `GET /api/v1/sessions/{session_id}/results` — Seans sonuçları
- `GET /api/v1/drivers` — Sezon pilotları
- `GET /api/v1/drivers/career-stats` — 2026 pilotlarının kariyer pole, podyum ve şampiyonluk sayıları
- `GET /api/v1/drivers/{driver_id}/career-stats` — Seçilen pilotun kariyer pole, podyum ve şampiyonluk sayıları
- `GET /api/v1/drivers/{driver_id}` — Pilot profili ve sezon sonuçları

Koleksiyon yanıtları `{ "data": [...] }`, pilot profil yanıtı `{ "data": { "driver": {...}, "results": [...] } }` biçimindedir. Backend veritabanı boşsa takvim veya sonuç listeleri boş dönebilir.

Backend yalnızca 2026 sezonu verilerini sunar. Veritabanı ilk kurulumda boşsa takvim veya sonuç listeleri boş dönebilir; bu durumda backend tarafında `python -m scripts.import_2026_data` komutuyla 2026 verileri içe aktarılmalıdır. Sağlık kontrolü `GET http://localhost:5000/api/v1` üzerinden `{"status":"ok"}` yanıtıyla doğrulanabilir.

Kullanıcı istemleri `prompt.md`, tamamlanan adımlar ve devam notları `ai_yapti.md` dosyalarındadır.
