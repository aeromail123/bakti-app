#!/usr/bin/env bash
# Menjalankan semua migration dan uji keamanan pada database kosong.
# Pakai: DATABASE_URL=postgres://... supabase/tests/run.sh  (database HARUS kosong, jangan pakai database asli)
set -euo pipefail
cd "$(dirname "$0")"
run() { psql "$DATABASE_URL" -X -q -v ON_ERROR_STOP=1 -f "$1"; }
run 00_supabase_shim.sql
for migration in ../migrations/*.sql; do run "$migration"; done
for test in *.test.sql; do run "$test"; done
echo "Semua uji database lolos."
