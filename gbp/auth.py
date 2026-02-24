"""Google OAuth2 authentication for Business Profile API."""

import os
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

SCOPES = [
    "https://www.googleapis.com/auth/business.manage",
]

TOKEN_PATH = Path("token.json")


def get_credentials(client_secrets_file: str = "credentials.json") -> Credentials:
    """Obtain valid Google OAuth2 credentials, prompting login if needed."""
    creds = None

    if TOKEN_PATH.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN_PATH), SCOPES)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not Path(client_secrets_file).exists():
                raise FileNotFoundError(
                    f"Client secrets file not found: {client_secrets_file}\n"
                    "Download it from Google Cloud Console > APIs & Services > Credentials\n"
                    "and save it as 'credentials.json' in the project root."
                )
            flow = InstalledAppFlow.from_client_secrets_file(client_secrets_file, SCOPES)
            creds = flow.run_local_server(port=0)

        TOKEN_PATH.write_text(creds.to_json())

    return creds


def get_business_profile_service(creds: Credentials):
    """Build the My Business Business Information API service."""
    return build("mybusinessbusinessinformation", "v1", credentials=creds)


def get_account_management_service(creds: Credentials):
    """Build the My Business Account Management API service."""
    return build("mybusinessaccountmanagement", "v1", credentials=creds)


def get_reviews_service(creds: Credentials):
    """Build the My Business Reviews API service (via discovery)."""
    return build("mybusiness", "v4", credentials=creds,
                 discoveryServiceUrl="https://mybusinessreviews.googleapis.com/$discovery/rest?version=v1")


def get_performance_service(creds: Credentials):
    """Build the My Business Performance API service."""
    return build("businessprofileperformance", "v1", credentials=creds)
