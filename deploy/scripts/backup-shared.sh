#!/usr/bin/env bash
set -euo pipefail
umask 077
app_home="${HOME}/mars_app"
storage_home="${HOME}/mars_storage"
backup_home="${HOME}/backups/mars-site"
mkdir -p "${backup_home}"
php -r '$cfg=require getenv("HOME")."/mars_app/config.php"; $db=new PDO("sqlite:".$cfg["storage_dir"]."/site.sqlite"); $db->exec("PRAGMA wal_checkpoint(FULL)");'
stamp="$(date +%Y%m%d-%H%M%S)"
tar -czf "${backup_home}/mars-site-${stamp}.tar.gz" -C "${HOME}" "$(basename "${app_home}")" "$(basename "${storage_home}")"
find "${backup_home}" -type f -name 'mars-site-*.tar.gz' -mtime +14 -delete
test -s "${backup_home}/mars-site-${stamp}.tar.gz"
echo "${backup_home}/mars-site-${stamp}.tar.gz"
