FROM python:3.11-slim

ENV TZ=America/Sao_Paulo

RUN apt-get update \
    && apt-get install -y --no-install-recommends cron tzdata \
    && ln -snf /usr/share/zoneinfo/$TZ /etc/localtime \
    && echo $TZ > /etc/timezone \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY enviar.py /app/enviar.py
COPY entrypoint.sh /entrypoint.sh

# Dispara às 00:00 de 29/12; enviar.py aguarda 1s (00:00:01).
RUN echo "0 0 29 12 * root /usr/local/bin/python /app/enviar.py >> /var/log/cron.log 2>&1" > /etc/cron.d/aniversario \
    && chmod 0644 /etc/cron.d/aniversario \
    && sed -i 's/\r$//' /entrypoint.sh \
    && chmod +x /entrypoint.sh \
    && touch /var/log/cron.log

ENTRYPOINT ["/entrypoint.sh"]
