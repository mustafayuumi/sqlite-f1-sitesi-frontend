# Kullanıcı istemleri

## 1. F1 2026 frontend sitesi

> ilk olarak her promptta sana yazacağım adımları promptla beraber uyuglayacaksın. propmt.md isimli bir dosyada yazdığım promptları depola ai_yapti.md isimli dosyada kendi ilerlemeni kaydet yaptığın her adımda ne yaptığnı oraya yaz, başka bir ai ile veya başka bir chat ile projeyi açtığımda o dosya ile yapılmış adımları anlayabileceğin şekilde yaz. her adımda bunları uygulayacaksın.
>
> şimdi ilk adımı veriyorum f1 2026 sezonu gplerinin yarış sonuçlarını, sıralama turları sonuçlarını, antrenman turları sonuçlarını gösteren bir site için frontend hazırlayacağız. html css ve javascript kullanacaksın. daha önce bir api hazırladım ihtiyacın olan bilgileri o apiden alabilirsin
>
> https://github.com/mustafayuumi/sqlite-f1-sitesi-backend
>
> f1 2026 seszonunun gplerini gösterecek, gpye girince antrenman turlarının sıralama turlarının ve yarışın sıralamasını gösterecek bir de pilotlar sayfası olacak o sayfada her pilotn kendine özel sayfası olacak pilotların kendine özel sayfasında o pilotun takımını sezon boyunca antrenman sıralama ve yarış sıralamalarını hepsini birlikte gösterecek.

## 2. API adresi

> 127.0.0.1:5000 portunda api çalışıyor ona göre jsi düzenle

## 3. Backend endpointleri

> `GET` | `/api/v1/seasons/2025/grand-prix` | 2025 Grand Prix yarışlarını tur sırasına göre listeler
>
> `GET` | `/api/v1/grand-prix/{grand_prix_id}/sessions` | Grand Prix'nin antrenman, sıralama, sprint ve yarış seanslarını listeler
>
> `GET` | `/api/v1/sessions/{session_id}/results` | Bir seansın sonuçlarını sıralama konumuna göre listeler
>
> `GET` | `/api/v1/drivers` | 2025 sezonunda sonucu bulunan pilotları listeler
>
> `GET` | `/api/v1/drivers/{driver_id}` | Pilotun 2025 profilini ve tüm seanslardaki sonuçlarını getirir
>
> endpointler bu şekilde

## 4. Açık tema ve 2026 sezonu

> tema düzenleyeceğiz. site açık temalı olacak bir de sezon 2025 sezonu değil 2026 sezonu navbarda sağda 2025 sezonu yazıyor o 2026 olacak
