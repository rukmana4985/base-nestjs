# 🚀 NestJS Base Code (Professional Boilerplate)
Boilerplate NestJS dengan standar arsitektur dilengkapi dengan fitur RBAC, Redis Caching, Image Processing, dan Auto Module Generator.

🛠️ Persiapan Awal (Setup)
Install Dependencies

```bash
npm install
```

Database Migration & Seed

```bash
npx prisma migrate dev
npx prisma db seed
```

🔐 Role Based Access Control (RBAC)
Default Roles:
- SUPER_ADMIN (Full Access)
- ADMIN (Restricted Access)
- USER (Read Only)

Akun Default (Seeder):
- Email: superadmin@mail.com
- Password: password123

🏗️ Custom Generate Module
Gunakan perintah berikut untuk membuat satu modul CRUD lengkap secara instan:

```bash
npm run gen
```

Penting: Masukkan nama modul dalam bentuk Singular (Contoh: brand).

Fitur Otomatis (Included):

✅ Controller & Controller.spec.ts

✅ Service (CRUD Logic)

✅ Resource (Response Transformer)

✅ Create & Update DTO

✅ Auto-Register di app.module.ts

Manual Task (Not Included):

⚠️ Schema Table: Daftarkan model tabel secara mandiri di prisma.schema sebelum/sesudah generate.

💾 Auto Detect Memory (Caching)
Sistem secara otomatis mendeteksi konfigurasi di .env:

Manual / Database Only: Matikan atau comment REDIS_URL di .env. Aplikasi akan berjalan tanpa cache (Contoh: Module Categories).

Redis Caching: Aktifkan REDIS_URL di .env. Aplikasi akan menggunakan Redis untuk performa tinggi (Contoh: Module Products).

📁 Dynamic Storage
Konfigurasi penyimpanan file melalui driver di .env:

Local: Set STORAGE_DRIVER=local untuk menyimpan file di storage internal server.

Cloud: Set STORAGE_DRIVER=cloud dan sesuaikan URL storage untuk integrasi pihak ketiga.

⚙️ Environment Configuration (.env)

```env
# DATABASE (MySQL)
DATABASE_URL="mysql://root@localhost:3306/base_code_nest"

# CACHE (Redis - optional)
# REDIS_URL="redis://127.0.0.1:6379"

# STORAGE
# Pilihan: local / cloud
STORAGE_DRIVER="local"
APP_URL="http://localhost:3000"

# SECURITY
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="1d"
```
📦 Contoh Module Tersedia
PRODUCTS: Contoh implementasi Full Power (Redis Cache + File Upload).

CATEGORIES: Contoh implementasi Standar CRUD (Database Only).
 
## ▶️ Menjalankan Aplikasi

```bash
npm run start:dev
```

- Server: http://localhost:3000
- Swagger: http://localhost:3000/api/docs
- Static assets: http://localhost:3000/public/

## 📜 Script Tersedia

```bash
npm run build       # Build TypeScript -> dist
npm run start       # Start produksi (require dist)
npm run start:dev   # Start development (watch)
npm run lint        # ESLint + Prettier
npm run test        # Jest unit test
```

## 🔐 Autentikasi (JWT)
- Strategy: [jwt.strategy.ts](file:///Users/administrator/Coding/Learning/NestJS/base-code/src/auth/strategies/jwt.strategy.ts)
- Guard: [jwt-auth.guard.ts](file:///Users/administrator/Coding/Learning/NestJS/base-code/src/auth/guards/jwt-auth.guard.ts)
- Controller: [auth.controller.ts](file:///Users/administrator/Coding/Learning/NestJS/base-code/src/auth/auth.controller.ts)

Endpoint umum:
- POST /auth/register
- POST /auth/login
- GET /auth/profile (Bearer token)

## ⚡ Caching (Hybrid)
Konfigurasi cache global berada di [app.module.ts](file:///Users/administrator/Coding/Learning/NestJS/base-code/src/app.module.ts):
- Jika `REDIS_URL` ada, memakai Redis
- Jika tidak, memakai in-memory cache

Helper: [cache.helper.ts](file:///Users/administrator/Coding/Learning/NestJS/base-code/src/common/helpers/cache.helper.ts)

Contoh pemakaian helper:

```ts
// Di service Anda
// return this.cacheHelper.getOrSet('products:all', () => this.prisma.product.findMany(), 600_000);
```

## 📁 Struktur Direktori
- src/auth: autentikasi (controller, guard, strategy)
- src/products: modul produk (CRUD, upload, pagination)
- src/users: modul user
- src/common: helper, interceptor, filter, DTO umum
- src/prisma: service dan akses Prisma
- src/main.ts: bootstrap dan konfigurasi global

## 🩺 Troubleshooting
- Prisma: `npx prisma validate` untuk cek schema
- Build gagal karena env: pastikan `.env` terisi `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`
- Redis optional: hapus `REDIS_URL` jika tidak memakai cache eksternal
