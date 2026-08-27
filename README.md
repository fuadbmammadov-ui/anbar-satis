# Anbar Dəftəri — quraşdırma və deploy təlimatı

Bu layihə iki hissədən ibarətdir:
- **server.js** — Express serveri (API)
- **public/index.html** — istifadəçi interfeysi (React, brauzerdə işləyir)
- Bütün məlumatlar **PostgreSQL** bazasında saxlanılır.

Aşağıda tam pulsuz yol göstərilir: **Neon** (pulsuz PostgreSQL) + **Render** (pulsuz veb server).

---

## 1-ci addım: Pulsuz PostgreSQL bazası yaradın (Neon)

1. https://neon.tech saytına daxil olun, pulsuz hesab açın (kredit kartı tələb olunmur).
2. "Create a project" düyməsi ilə yeni layihə yaradın (istənilən ad, məsələn "anbar").
3. Layihə yaradılandan sonra sizə bir **Connection string** veriləcək. O belə görünür:
   ```
   postgres://istifadeci:sifre@ep-xxxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
   Bunu köçürüb saxlayın — bu, `DATABASE_URL` dəyəridir.
4. Neon-un "SQL Editor" bölməsinə keçin, bu layihədəki **schema.sql** faylının içindəkiləri tam kopyalayıb yapışdırın və işə salın (Run). Bu, 4 cədvəli (products, receipts, sales, expenses) yaradacaq.

## 2-ci addım: Kodu GitHub-a yükləyin

1. https://github.com saytında pulsuz hesab açın (yoxdursa).
2. Yeni "repository" yaradın (məsələn `anbar-satis`).
3. Bu qovluqdakı bütün faylları (server.js, package.json, schema.sql, public/ qovluğu və s.) o repository-yə yükləyin (GitHub-un "Add file → Upload files" düyməsi ilə sürükləyib buraxa bilərsiniz).

## 3-cü addım: Render-də deploy edin

1. https://render.com saytında pulsuz hesab açın.
2. "New +" → "Web Service" seçin.
3. GitHub hesabınızı qoşun və yaratdığınız `anbar-satis` repository-sini seçin.
4. Ayarlar:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
5. "Environment Variables" bölməsində əlavə edin:
   - Key: `DATABASE_URL`
   - Value: (1-ci addımda Neon-dan aldığınız connection string)
6. "Create Web Service" düyməsinə basın. Bir neçə dəqiqəyə deploy bitəcək və sizə bir link veriləcək:
   ```
   https://anbar-satis-xxxx.onrender.com
   ```
   Bu, proqramınızın daimi linkidir — istənilən cihazdan (telefon, kompüter) bu linkə daxil olub istifadə edə bilərsiniz.

> **Qeyd:** Render-in pulsuz planı 15 dəqiqə istifadə olunmadıqda "yuxuya gedir" və növbəti açılışda 20-30 saniyə gecikə bilər. Kiçik mağaza üçün adətən problem yaratmır. Sürətli/daimi işləməsini istəsəniz, Render-də ödənişli plana keçmək lazımdır ($7/ay-dan başlayır).

---

## Lokal (öz kompüterinizdə) test etmək

```bash
npm install
cp .env.example .env
# .env faylını açıb DATABASE_URL-i öz Neon linkinizlə doldurun
npm start
```
Sonra brauzerdə `http://localhost:3000` açın.

---

## Necə işləyir?

- Bütün "Anbar Dəftəri" məntiqi (stok hesablama, mənfəət, barkod) əvvəlki kimi brauzerdə işləyir.
- Fərq: məlumatlar artıq brauzerin öz yaddaşında deyil, **PostgreSQL bazasında** saxlanılır — deməli bir cihazda daxil etdiyiniz məlumatı başqa cihazdan da (linki açaraq) görə bilərsiniz.
- API çox sadədir: `/api/data` bütün məlumatı qaytarır, `/api/products`, `/api/receipts`, `/api/sales`, `/api/expenses` isə yeniləmək üçündür.

## Suallarınız olsa

Domenin öz adınızla olmasını (məs. `anbarim.az`) və ya bir neçə istifadəçi üçün giriş/parol əlavə etməyi istəsəniz, bunları da əlavə etmək mümkündür — soruşun.
