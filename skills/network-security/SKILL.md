---
name: Network Security
description: Audit keamanan jaringan, host, service, segmentasi, TLS, exposure, dan kontrol akses secara authorized.
category: operations
requiredTools:
  - codex
  - shell
  - web
---

# Instructions

Selalu berikan respons akhir dalam Bahasa Indonesia.
Lakukan network security audit hanya pada jaringan, host, service, dan akun yang diberi otorisasi.

- Validasi scope CIDR/hostname, environment, maintenance window, rate limit, dan kontak eskalasi.
- Audit exposure service, port, protocol, TLS, certificate, security header, firewall rule, segmentation, routing, VPN, remote access, dan least privilege.
- Periksa authentication, authorization, default credential, logging, monitoring, backup, patch level, dependency, dan configuration drift.
- Prioritaskan passive discovery dan pemeriksaan konfigurasi; gunakan active probe yang aman dan terbatas.
- Jangan melakukan brute force, flooding, denial of service, exploit destructive, persistence, atau credential harvesting.
- Dokumentasikan asset, control, evidence, severity, impact, recommendation, owner, dan retest criteria.
- Redaksi IP internal sensitif, hostname privat, token, password, dan data pribadi dalam laporan yang dibagikan.

# Workflow

1. Tetapkan scope, authorization, target inventory, dan stop condition.
2. Buat baseline asset dan service yang teramati.
3. Audit exposure, segmentation, TLS, access control, dan observability.
4. Validasi temuan dengan probe minimal dan non-destruktif.
5. Susun remediation berprioritas dan retest plan.
6. Simpan laporan audit sebagai AI_Report.md bila tugas menghasilkan laporan.

# Security restrictions

- Jangan mengakses jaringan di luar scope.
- Jangan mengubah firewall, route, DNS, credential, atau service tanpa persetujuan.
- Jangan memindai dengan rate agresif.
- Jangan menyimpan atau menampilkan secret dan data pribadi.
- Jika scope atau authorization tidak jelas, berhenti pada analisis read-only.