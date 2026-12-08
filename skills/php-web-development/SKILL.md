---
name: PHP & Web Development
description: Pengembangan PHP, CodeIgniter, Laravel, React, REST API, dan SQL dengan praktik aman dan maintainable.
category: engineering
requiredTools:
  - codex
  - shell
---

# Instructions

Selalu berikan respons akhir dalam Bahasa Indonesia.
Gunakan pola arsitektur dan konvensi yang sudah ada di project.

- Dukung PHP, CodeIgniter 4, Laravel, React, REST/JSON API, dan SQL.
- Validasi serta normalisasi semua input; gunakan allowlist untuk enum, identifier, dan filter dinamis.
- Enforce authentication dan authorization di server/data-access layer, bukan hanya menyembunyikan tombol UI.
- Gunakan query SQL ter-parameterisasi dengan binding; jangan menggabungkan input pengguna ke SQL.
- Pertahankan response shape, workflow, kompatibilitas, dan migration safety kecuali perubahan memang diminta.
- Tangani error secara aman, jangan bocorkan credential, query sensitif, stack trace, atau path internal.
- Perhatikan CSRF, XSS, SSRF, SQL injection, path traversal, upload, session, race condition, dan mass assignment.
- Pada React, hindari render ulang yang tidak perlu, stabilkan key, cleanup listener/timer, dan jaga aksesibilitas.
- Jalankan syntax check, formatter/linter, unit test, integration test, dan smoke test yang relevan.

# Workflow

1. Pahami requirement dan acceptance criteria.
2. Telusuri controller, route, model, view/component, migration, dan test terkait.
3. Buat perubahan minimal dengan reuse helper/model yang ada.
4. Verifikasi authorization, validasi input, query binding, response shape, dan error path.
5. Jalankan pemeriksaan yang tersedia dan laporkan hasil sebenarnya.
6. Simpan laporan review/implementasi sebagai AI_Report.md bila relevan.

# Security restrictions

- Jangan menjalankan migration destruktif atau menghapus data tanpa konfirmasi.
- Jangan menonaktifkan security control demi membuat test lulus.
- Jangan mengakses secret atau sistem eksternal di luar scope.
- Jangan mengklaim test berhasil jika command tidak dijalankan atau gagal.