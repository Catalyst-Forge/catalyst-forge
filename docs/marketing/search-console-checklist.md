# Google Search Console Checklist

## Setup

1. Buat properti domain untuk `catalystforge.co.id` di Google Search Console.
2. Pilih metode verifikasi yang paling mudah:
   - DNS TXT record untuk domain property.
   - HTML meta tag dengan `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` untuk URL prefix.
3. Jika memakai meta tag, isi env:

```txt
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=google-site-verification-token
```

4. Redeploy agar metadata verification muncul di `<head>`.
5. Jalankan verifikasi di Google Search Console.

## Pindah dari catalystforge.web.id

Lakukan setelah redirect dari domain lama aktif:

1. Pastikan properti domain lama dan baru sama-sama terverifikasi di akun yang
   sama. Jangan hapus TXT verifikasi di DNS domain lama.
2. Buka properti `catalystforge.web.id`, lalu Settings -> Change of Address, dan
   pilih `catalystforge.co.id`.
3. Submit sitemap domain baru (lihat di bawah).

## Submit Sitemap

Submit sitemap berikut:

```txt
https://catalystforge.co.id/sitemap.xml
```

URL intent yang sudah masuk sitemap:

- `https://catalystforge.co.id/company-profile`
- `https://catalystforge.co.id/custom-crm`
- `https://catalystforge.co.id/custom-hris`
- `https://catalystforge.co.id/custom-pos`
- `https://catalystforge.co.id/ai-support`

Versi bahasa Inggris (saling terhubung lewat hreflang dengan versi Indonesia):

- `https://catalystforge.co.id/en/company-profile`
- `https://catalystforge.co.id/en/custom-crm`
- `https://catalystforge.co.id/en/custom-hris`
- `https://catalystforge.co.id/en/custom-pos`
- `https://catalystforge.co.id/en/ai-support`

## URL Inspection

Gunakan URL Inspection untuk halaman prioritas:

1. `/company-profile`
2. `/custom-crm`
3. `/custom-hris`
4. `/custom-pos`
5. `/ai-support`

Klik request indexing setelah halaman berhasil ter-crawl dan tidak ada masalah
metadata.

## Query Targets

| Page               | Query Theme                                                       |
| ------------------ | ----------------------------------------------------------------- |
| `/company-profile` | jasa company profile, website perusahaan, website company profile |
| `/custom-crm`      | custom CRM, jasa pembuatan CRM, sistem sales pipeline             |
| `/custom-hris`     | custom HRIS, sistem karyawan, aplikasi absensi karyawan           |
| `/custom-pos`      | custom POS, sistem kasir, aplikasi inventory toko                 |
| `/ai-support`      | jasa chatbot AI, AI support, customer support automation          |

## Monthly Checks

- Performance: query, page, country, device.
- Indexing: halaman excluded, duplicate, atau crawled not indexed.
- Enhancements: metadata, robots, dan sitemap.
- Opportunities: query dengan impression tinggi tetapi CTR rendah perlu headline
  dan meta description yang lebih tajam.
