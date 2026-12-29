import os
import smtplib
import sys
import time
from datetime import datetime
from email.message import EmailMessage


def log(level, msg):
    stream = sys.stderr if level == "ERROR" else sys.stdout
    ts = datetime.now().astimezone().strftime("%Y-%m-%d %H:%M:%S %z")
    print(f"[{ts}] {level}: {msg}", file=stream, flush=True)


def main():
    # Garante o disparo às 00:00:01 quando chamado pelo cron às 00:00.
    time.sleep(1)

    try:
        sender = os.environ["SENDER_EMAIL"]
        password = os.environ["APP_PASSWORD"].replace(" ", "")
        recipient = os.environ["RECIPIENT_EMAIL"]
        gift_url = os.environ["GIFT_URL"]
    except KeyError as e:
        log("ERROR", f"Variável de ambiente ausente: {e.args[0]}")
        return 1

    msg = EmailMessage()
    msg["Subject"] = "🎉 Feliz Aniversário! Seu presente chegou"
    msg["From"] = sender
    msg["To"] = recipient

    msg.set_content(
        "Feliz Aniversário, MEU LOVE!\n\n"
        "Preparei um presente especial para você. Acesse o link abaixo:\n"
        f"{gift_url}\n"
    )
    msg.add_alternative(
        f"""\
<!DOCTYPE html>
<html lang="pt-BR">
<body style="margin:0;padding:0;background:#fdf2f8;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0;">
    <tr><td align="center">
      <table role="presentation" width="480" cellpadding="0" cellspacing="0"
             style="background:#ffffff;border-radius:12px;padding:32px;text-align:center;">
        <tr><td style="font-size:48px;">🎂</td></tr>
        <tr><td style="font-size:26px;font-weight:bold;color:#be185d;padding:8px 0;">Feliz Aniversário!</td></tr>
        <tr><td style="font-size:16px;color:#444444;padding-bottom:24px;">
          Preparei um presente especial para você.
        </td></tr>
        <tr><td>
          <a href="{gift_url}"
             style="display:inline-block;background:#be185d;color:#ffffff;text-decoration:none;
                    padding:14px 28px;border-radius:8px;font-size:16px;font-weight:bold;">
            🎁 Abrir meu presente
          </a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
""",
        subtype="html",
    )

    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=30) as smtp:
            smtp.login(sender, password)
            smtp.send_message(msg)
        log("INFO", f"E-mail enviado com sucesso para {recipient}")
        return 0
    except Exception as e:
        log("ERROR", f"Falha ao enviar e-mail: {type(e).__name__}: {e}")
        return 1


if __name__ == "__main__":
    sys.exit(main())
