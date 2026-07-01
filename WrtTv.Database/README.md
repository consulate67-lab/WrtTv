# WrtTv Database

PostgreSQL veritabanı schema dosyaları.

## Gereksinimler

- PostgreSQL 13+
- pgAdmin 4 (opsiyonel)

## Kurulum

### 1. PostgreSQL Veritabanı Oluşturma

```bash
# PostgreSQL'e bağlan
psql -U postgres

# Veritabanı oluştur
CREATE DATABASE wrttv;
CREATE USER wrttv_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE wrttv TO wrttv_user;
\q
```

### 2. Schema Çalıştırma

```bash
# Schema dosyasını çalıştır
psql -U wrttv_user -d wrttv -f schema.sql
```

### 3. Veya pgAdmin ile

1. pgAdmin'i aç
2. Servers > PostgreSQL'e tıkla
3. Databases > Create > Database (wrttv)
4. wrttv veritabanına sağ tıkla > Query Tool
5. schema.sql dosyasının içeriğini yapıştır ve Execute

## Tablolar

| Tablo | Açıklama |
|-------|----------|
| `erp_connections` | ERP SQL bağlantı bilgileri |
| `companies` | Firma tanımları |
| `process_definitions` | Proses kod tanımları |
| `machine_definitions` | Makine tanımları |
| `personnel_definitions` | Personel tanımları |

## Tablo İlişkileri

```
erp_connections (1) ----< (N) companies
companies (1) ----< (N) process_definitions
companies (1) ----< (N) machine_definitions
companies (1) ----< (N) personnel_definitions
```

## Ortam Değişkenleri

Backend için:

```bash
# Linux/Mac
export DATABASE_URL="Host=localhost;Database=wrttv;Username=wrttv_user;Password=your_password"

# Windows
set DATABASE_URL=Host=localhost;Database=wrttv;Username=wrttv_user;Password=your_password
```

## Test Kullanıcıları

Schema çalıştırıldığında örnek veriler eklenir:

- **Firma:** Demo Firma
- **Prosesler:** Kesim, Dikim, Kalite Kontrol
- **Makineler:** CNC Kesim Makinesi 1, Dikiş Makinesi 1-2
- **Personel:** Ahmet Yılmaz, Mehmet Demir, Ayşe Kaya
