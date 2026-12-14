# Güvenlik Spesifikasyonu (Security Spec)

## 1. Veri Değişmezleri (Data Invariants)

1. **Müvekkil Gizliliği (PII İzolasyonu)**: `/clients/{clientId}` ve `/cases/{caseId}` koleksiyonları yalnızca `email_verified == true` olan yetkili avukat hesabı (`av.edaaldanmaz@gmail.com` veya `/admins/{uid}`) tarafından okunabilir ve yazılabilir.
2. **İlişkisel Bütünlük**: Bir dava dosyası (`/cases/{caseId}`) yalnızca sistemde mevcut bir `/clients/{clientId}` belgesine bağlı olarak oluşturulabilir (`exists()` kontrolü).
3. **Sıfır Kişisel Veri ile Takip**: Kamuya açık dosya sorgulama yalnızca `/case_trackers/{trackingCode}` koleksiyonundan tekil `get` ile yapılabilir (`allow list` yalnızca yetkili avukata açıktır). Bu belgede tam ad, telefon, e-posta veya T.C. kimlik numarası yer almaz.
4. **Değişmezlik ve Zaman Bütünlüğü**: `createdAt`, `ownerUid`, `clientId` ve `trackingCode` alanları oluşturulduktan sonra değiştirilemez; tüm `createdAt` ve `updatedAt` alanları `request.time` ile doğrulanır.
5. **Sıkı Alan Sınırları**: Tüm metin alanları maksimum uzunluk sınırına, listeler ise `<= 12` eleman sınırına tabidir.

## 2. Test Senaryoları (Dirty Dozen Payloads)

1. Anonim veya giriş yapmamış kullanıcının `/clients` listesini okumaya çalışması -> `PERMISSION_DENIED`.
2. Doğrulanmamış (`email_verified: false`) sahte admin e-postasıyla `/cases` okumaya çalışması -> `PERMISSION_DENIED`.
3. Ziyaretçinin `/case_trackers` üzerinde `list` sorgusu çalıştırarak tüm dosyaları çekmeye çalışması -> `PERMISSION_DENIED`.
4. Müvekkil kaydına şema dışı gölge alan (`isAdmin: true`) eklenmesi -> `PERMISSION_DENIED`.
5. Dava dosyasında `clientId` olarak var olmayan bir müvekkil ID'si gönderilmesi -> `PERMISSION_DENIED`.
6. İletişim formundan (`consultations`) başlangıç durumu `"Randevu Planlandı"` olarak talep gönderilmesi -> `PERMISSION_DENIED`.
7. Sahte `createdAt` zaman damgası ile kayıt oluşturulması -> `PERMISSION_DENIED`.
8. Dava güncellemesinde `ownerUid` veya `createdAt` alanlarının değiştirilmesi -> `PERMISSION_DENIED`.
9. Belge ID'si olarak 128 karakterden uzun veya özel karakterli ID enjeksiyonu -> `PERMISSION_DENIED`.
10. `milestones` dizisine 12'den fazla eleman gönderilmesi -> `PERMISSION_DENIED`.
11. `practiceArea` alanına geçersiz bir enum değeri gönderilmesi -> `PERMISSION_DENIED`.
12. Yetkisiz bir kullanıcının `/admins/{uid}` altına kendi kaydını eklemeye çalışması -> `PERMISSION_DENIED`.
