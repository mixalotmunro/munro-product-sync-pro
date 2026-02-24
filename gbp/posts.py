"""Posts management – create, list, and delete Google Business posts."""

from typing import Optional

from googleapiclient.discovery import build
from rich.console import Console
from rich.table import Table

console = Console()

# The Local Posts API uses the v4 mybusiness endpoint
DISCOVERY_URL = "https://mybusiness.googleapis.com/$discovery/rest?version=v4"


def _get_posts_service(creds):
    """Build the v4 mybusiness service for local posts."""
    return build("mybusiness", "v4", credentials=creds, discoveryServiceUrl=DISCOVERY_URL)


def list_posts(creds, location_name: str, page_size: int = 10):
    """List recent posts for a location."""
    service = _get_posts_service(creds)
    response = service.accounts().locations().localPosts().list(
        parent=location_name, pageSize=page_size
    ).execute()
    posts = response.get("localPosts", [])

    if not posts:
        console.print("[yellow]No posts found for this location.[/yellow]")
        return []

    table = Table(title="Google Business Posts")
    table.add_column("Post ID", style="green", max_width=20)
    table.add_column("Type", style="cyan")
    table.add_column("Summary", style="white", max_width=50)
    table.add_column("State", style="magenta")
    table.add_column("Created", style="blue")

    for post in posts:
        post_id = post["name"].split("/")[-1]
        topic = post.get("topicType", "N/A")
        summary = post.get("summary", "")[:50]
        state = post.get("state", "N/A")
        created = post.get("createTime", "N/A")[:10]
        table.add_row(post_id, topic, summary, state, created)

    console.print(table)
    return posts


def create_post(creds, location_name: str, summary: str,
                topic_type: str = "STANDARD",
                call_to_action: Optional[dict] = None,
                media: Optional[list] = None):
    """Create a new local post.

    Args:
        summary: Post text content (max 1500 chars).
        topic_type: STANDARD, EVENT, OFFER, or ALERT.
        call_to_action: e.g. {"actionType": "LEARN_MORE", "url": "https://..."}
        media: list of {"mediaFormat": "PHOTO", "sourceUrl": "https://..."}
    """
    service = _get_posts_service(creds)

    body = {
        "topicType": topic_type,
        "summary": summary[:1500],
        "languageCode": "en",
    }

    if call_to_action:
        body["callToAction"] = call_to_action

    if media:
        body["media"] = media

    response = service.accounts().locations().localPosts().create(
        parent=location_name, body=body
    ).execute()

    console.print(f"[green]Post created successfully![/green]")
    console.print(f"  Post ID: {response['name'].split('/')[-1]}")
    return response


def delete_post(creds, post_name: str):
    """Delete a local post by its full resource name."""
    service = _get_posts_service(creds)
    service.accounts().locations().localPosts().delete(name=post_name).execute()
    console.print(f"[green]Post deleted: {post_name}[/green]")


def create_update_post(creds, location_name: str, summary: str,
                       cta_url: Optional[str] = None, photo_url: Optional[str] = None):
    """Convenience: create a standard update post with optional CTA and photo."""
    cta = None
    if cta_url:
        cta = {"actionType": "LEARN_MORE", "url": cta_url}

    media = None
    if photo_url:
        media = [{"mediaFormat": "PHOTO", "sourceUrl": photo_url}]

    return create_post(creds, location_name, summary,
                       call_to_action=cta, media=media)


def create_offer_post(creds, location_name: str, summary: str,
                      coupon_code: Optional[str] = None,
                      redeem_url: Optional[str] = None,
                      start_date: Optional[str] = None,
                      end_date: Optional[str] = None):
    """Create an offer post with optional coupon details."""
    service = _get_posts_service(creds)

    body = {
        "topicType": "OFFER",
        "summary": summary[:1500],
        "languageCode": "en",
        "offer": {},
    }

    if coupon_code:
        body["offer"]["couponCode"] = coupon_code
    if redeem_url:
        body["offer"]["redeemOnlineUrl"] = redeem_url

    if start_date and end_date:
        body["event"] = {
            "title": summary[:58],
            "schedule": {
                "startDate": _parse_date(start_date),
                "endDate": _parse_date(end_date),
            },
        }

    response = service.accounts().locations().localPosts().create(
        parent=location_name, body=body
    ).execute()

    console.print(f"[green]Offer post created![/green]")
    return response


def _parse_date(date_str: str) -> dict:
    """Parse YYYY-MM-DD into Google API date object."""
    parts = date_str.split("-")
    return {"year": int(parts[0]), "month": int(parts[1]), "day": int(parts[2])}
