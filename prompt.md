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

## 5. 2026 backend uyumu ve port 5000 güncellemesi

> prompt.md dosyasında geçmişte yazdığım promptlar var her promptta geçerli olacak komutları aynen uygula, backend readmesini ekte yükledim o backende uygun şekilde endpointleri güncelle, şuan 5000inci portta backend çalışıyor

## 6. Roboto fontu ve pilot kartları tasarımı

> tasarımı bu sefer iyi yapmışsın fontu roboto ile değiştir. pilotlar sayfasında pilotlar kart şeklinde görünsün solda pilot resmi altında numarası sağda da pilot ismi görünsün

## 7. Sıralama turları ve antrenman turları sekmeleri

> takvim ve pilotlar sekmelerinin yanına bir de sıralama turları antrenman turları sekmeleri olsun bütün gplerin sıralama turları sıralmalarını ve antrenman turları sıralamalarını göstersin

## 8. Pilot resimlerini media klasöründe depolama

> kartlar güzel şimdi pilotların resimlerini de ekle. resimleri media adında bi klasör oluşturup içinde depola. kartlarda resimlerde pilotların resmi görünsün

## 9. Pilot detay sayfasında resim, biyografi ve kariyer istatistikleri

> pilotların üstüne tıklayınca açılan sayfada da pilot resmi, pilot biyografisi görünsün ardından aşağı kaydırınca çıktığı yarışlar görünsün. şampiyonluk sayısı podyum sayısı pole sayısı istatistikleri de görünsün, ekteki readmede api endpointleri yazıyor

## 10. Kimi Antonelli biyografisi ve Türkçe ülke isimleri

> kimi antonelli için biyografisinde tarihin en genç f1 şampiyonu olduğunu belirt, bütün pilotların ülke isimlerini de türkçe yaz

## 11. Takımlar sayfası ve takım görselleri

> pilotlar sayfasının yanında takımlar sayfası olsun katılan takımlar görünsün. ekteki readmede ihtiyacnı olan endpointler var. ayrıca prompt.md dosyasında geçmiş promptlar var her promptta yapılmasını istediğim işlemler halen geçerli yapılmaya devam etsin. takım resimlerini pilot resimleriyle aynı şekilde depola

## 12. Gerçek takım logoları

> takım logoları takımların gerçekten kullandığı logolar olsun logoları değiştir.

## 13. Takvimde ülke bayrakları ve round numarası düzeni

> takvim sayfasında ülkelerin bayrakları da olsun. sıra numaralarının altındaki race yazısını da kaldır sadece sırası görünsün örneğin 1 austrailian grand prix gibi. round ile metin arasına da ülke bayrağını koy 01 (bayrak resmi) australian grand prix şeklinde

## 14. Takım yöneticilerinin görev süresi gösterimi

> takımlar sayfasında takım yöneticilerinin görev sürelerini (göreve başladığı tarih) - günümüz şeklinde göster

## 15. Takvim, pilotlar ve takımlar sayfalarında arama kutusu

> takvim, pilotlar ve takımlar sayfalarına görseldeki arama kurallarına uygun arama kutuları ekle site temasına uygun renkte ve yapıda olsun

## 16. Takvim aramasında Türkçe ülke adı desteği

> takvimde aramada ülke ismini türkçe yazınca da bulsun çin yazınca da chinese grand prixi bulsun örnek olarak


## 17. Angular framework ve Docker ile yeniden yazma

> prompt.mdde sana geçmişte verdiğim komutlar var her komutta geçerli olmasını istediklerimi uygula, bu proje çıktı olarak hoşuma gitti fakat dosya yapısı app.jse toplandı. angular frameworkü ile projeyi tekrar yazmanı istiyorum arayüz görünümü aynı kalsın renkler tema kart yapısı vs. sadece angular ile yaz. nodejs i ve diğer ihtiyacın olacka bileşenleri docker ile sağla. gitignorea eklenemen gereken klasörleri de ekle


## 18. README.md çalıştırma talimatları

> nasıl çalıştırılacağını da readme.mdye yaz


## 19. Docker build kontrolü

> docker build etmiyor kontrol et


## 20. Sezon yorumları sayfası

> prompt.mddeki geçmiş promptlardan her promptta geçerli olanları uygulamaya devam et. takımlar sekmesinin yanına bir de sezon yorumları sayfası eklemek istiyorum backendde veritabanını hazırladım ekteki readmede ihtiyacın olan endpointler var. sezon yorumları sayfasında insanlar sezon hakkındaki görüşlerini paylaşacaklar. görünecek ad ve yorum girecekler sadece


## 21. Aramada boşlukları yoksayma

> arama özelliğinde harfler arasındaki boşluıkları yoksayıp arama sonucunu gösterecek şekilde yaz örneğin ç    in yazıldığında çin gpsini gösterecek. bütün arama kutuları için uygula


## 22. README.md'ye proje mimarisi ekleme

> readmeye proje mimarisini de yaz
