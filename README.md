# 🌿 Etrafımdakiler

Etrafındaki şeyleri — bitkileri, ağaçları, hayvanları, taşları, bulutları, aklına ne eserse — toplayıp fotoğraflayabileceğin, küçük notlar ve tarih ekleyebileceğin samimi bir doğa günlüğü.

Tek kullanıcılık, sade ve eğlenceli. Giriş/şifre yok — aç ve kullan.

## Özellikler

- 📂 **Kategoriler** — `Bitkiler`, `Ağaçlar`, `Hayvanlar` hazır gelir. İstediğin kadar yeni kategori ekleyebilir (Mantarlar, Kuşlar, Taşlar…), renk ve emoji seçebilirsin.
- 🌸 **Kayıtlar** — her kategoriye sınırsız öğe (gül, lale, çınar…) ekleyebilirsin.
- 🖼️ **Çoklu fotoğraf** — bir kayda istediğin kadar resim ekle, her resmin altına ayrı bir açıklama yaz.
- 🗓️ **Tarih / çekilme zamanı** — her kayda istediğin tarihi ve saati ver.
- 🔍 **Arama & filtre** — başlık, açıklama ve notlarda ara, kategoriye göre filtrele.
- 📱 **Mobil öncelikli** — telefonda da rahat kullanılır.

## Teknolojiler

- **Next.js (App Router) + TypeScript**
- **Tailwind CSS v4**
- **Supabase (PostgreSQL)** — kategoriler, kayıtlar, fotoğraf meta verisi
- **Cloudinary** — görsel depolama (opsiyonel; yoksa yerelde `public/uploads`)

## Kurulum

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Ardından: http://localhost:3000

## Supabase kurulumu (zorunlu)

1. [supabase.com](https://supabase.com) üzerinde ücretsiz proje oluştur.
2. **Project Settings → API** bölümünden şunları kopyala:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` secret → `SUPABASE_SERVICE_ROLE_KEY`  
     ⚠️ Bu anahtar **sadece sunucuda** kalır, asla frontend'e koyma.
3. **SQL Editor**'da `supabase/migrations/001_initial_schema.sql` dosyasının içeriğini yapıştırıp **Run** de.
4. `.env.local` dosyasına değerleri yaz.

Migration sonrası 3 varsayılan kategori otomatik eklenir.

## Cloudinary kurulumu (opsiyonel)

1. [cloudinary.com](https://cloudinary.com) üzerinde ücretsiz hesap aç.
2. Dashboard'tan `Cloud name`, `API Key`, `API Secret` değerlerini `.env.local`'e yaz.

> Cloudinary boş bırakılırsa görseller `public/uploads` klasörüne kaydedilir (sadece local geliştirme).

## Dağıtım

- **Vercel + Supabase:** Uygulama Vercel'de, veritabanı Supabase'de — ikisi birlikte sorunsuz çalışır.
- **Render:** Aynı env değişkenlerini Render dashboard'a ekle.

## Proje yapısı

```
src/
  app/api/               # REST uçları
  lib/
    db.ts                # Supabase veri katmanı
    supabase/            # client + tipler + mapper'lar
    cloudinary.ts
supabase/migrations/     # SQL şema (Supabase'de bir kez çalıştır)
```
