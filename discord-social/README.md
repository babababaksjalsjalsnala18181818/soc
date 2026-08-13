# yankı — Discord girişli sosyal medya MVP'si

Next.js (App Router) + NextAuth (Discord OAuth) + dosya tabanlı JSON "veritabanı".
Özellikler: Discord ile giriş, akış (post paylaşma), story (24 saatte silinir),
takip/takipçi sistemi, kullanıcılar arası birebir mesajlaşma (polling ile "canlı").

## 1) Discord uygulaması oluştur

1. https://discord.com/developers/applications → **New Application**
2. Sol menüden **OAuth2** → **Client ID** ve **Client Secret**'ı kopyala
3. **OAuth2 → Redirects** kısmına ekle:
   `http://localhost:3000/api/auth/callback/discord`

## 2) Ortam değişkenleri

```
cp .env.example .env
```

`.env` içine Discord bilgilerini gir, `NEXTAUTH_SECRET` için:

```
openssl rand -base64 32
```

## 3) Kurulum ve çalıştırma

```
npm install
npm run dev
```

http://localhost:3000 adresine git, "Discord ile giriş yap" ile dene.

## Veri nerede tutuluyor?

`data/db.json` dosyasında — kullanıcılar, gönderiler, story'ler, takip ilişkileri
ve mesajlar burada saklanıyor. Yüklenen görseller `public/uploads/` altına
kaydediliyor. Bu, hızlı bir MVP/demo çözümü; birden fazla kişi **aynı anda**
yoğun yazma yaptığında veya üretime çıkarken gerçek bir veritabanına
(PostgreSQL, MongoDB vb.) geçmen önerilir — `lib/db.js` dosyasındaki
fonksiyonları değiştirmen yeterli, geri kalan kod aynı kalabilir.

## Klasör yapısı

```
app/
  api/          -> tüm backend uçları (posts, stories, users, follow, messages, upload, auth)
  login/        -> giriş sayfası
  messages/     -> konuşma listesi + [userId] sohbet ekranı
  profile/      -> [username] profil sayfası
  search/       -> kullanıcı arama / keşfet
  stories/      -> story sayfası
  page.js       -> ana akış
components/     -> Navbar, StoryBar, ComposePost, PostCard, Providers
lib/
  db.js         -> JSON dosya veritabanı yardımcıları
  authOptions.js -> NextAuth + Discord provider yapılandırması
data/db.json    -> veritabanı dosyasının kendisi
```

## Sırada ne var?

- Gerçek zamanlı mesajlaşma için polling yerine WebSocket/Pusher/Ably eklenebilir
- Beğeni, yorum, bildirim sistemi henüz yok
- Gerçek veritabanına geçiş (özellikle çoklu kullanıcı ile yazma çakışmalarını önlemek için)
- Discord sunucusundaki bir bot ile entegrasyon (örn. siteye yeni takipçi geldiğinde Discord DM ile bildirim) ayrı bir bot projesi olarak eklenebilir
