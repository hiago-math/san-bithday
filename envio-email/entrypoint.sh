#!/bin/sh
set -e
# Expõe as variáveis do container ao cron.
printenv > /etc/environment
touch /var/log/cron.log
cron
exec tail -F /var/log/cron.log
