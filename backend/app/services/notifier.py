"""Push (Expo) and invite email (Resend). Stdlib HTTP only: no extra dependency."""

import json
import logging
import urllib.request
from typing import Protocol

from app.config import get_settings

logger = logging.getLogger(__name__)

EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send"
RESEND_URL = "https://api.resend.com/emails"


class Notifier(Protocol):
    def send_push(self, token: str, title: str, body: str) -> None: ...

    def send_invite_email(self, to: str, sender_name: str) -> None: ...


class NullNotifier:
    """Does nothing; kept for callers that want an inert notifier."""

    def send_push(self, token: str, title: str, body: str) -> None:
        logger.info("NullNotifier: push skipped")

    def send_invite_email(self, to: str, sender_name: str) -> None:
        logger.info("NullNotifier: invite skipped")


def _post_json(url: str, payload: dict, headers: dict[str, str]) -> None:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json", **headers},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=10):
        pass


class ExpoPush:
    """Expo push needs no key: always real outside tests."""

    def send_push(self, token: str, title: str, body: str) -> None:
        _post_json(EXPO_PUSH_URL, {"to": token, "title": title, "body": body}, {})


class NullEmail:
    """Used when RESEND_API_KEY is unset: invite emails are skipped."""

    def send_invite_email(self, to: str, sender_name: str) -> None:
        logger.info("NullEmail: invite skipped")


class ResendEmail:
    def __init__(self, resend_api_key: str, resend_from: str) -> None:
        self.resend_api_key = resend_api_key
        self.resend_from = resend_from

    def send_invite_email(self, to: str, sender_name: str) -> None:
        _post_json(
            RESEND_URL,
            {
                "from": self.resend_from,
                "to": [to],
                "subject": f"{sender_name} vous envoie un colis",
                "text": (
                    f"{sender_name} vous a envoyé un colis. "
                    "Créez un compte avec votre numéro de téléphone pour le suivre."
                ),
            },
            {"Authorization": f"Bearer {self.resend_api_key}"},
        )


class CompositeNotifier:
    """Push and email are selected independently."""

    def __init__(self, push: ExpoPush, email: ResendEmail | NullEmail) -> None:
        self.push = push
        self.email = email

    def send_push(self, token: str, title: str, body: str) -> None:
        self.push.send_push(token, title, body)

    def send_invite_email(self, to: str, sender_name: str) -> None:
        self.email.send_invite_email(to, sender_name)


def get_notifier() -> Notifier:
    settings = get_settings()
    email = (
        ResendEmail(settings.resend_api_key, settings.resend_from)
        if settings.resend_api_key
        else NullEmail()
    )
    return CompositeNotifier(ExpoPush(), email)
