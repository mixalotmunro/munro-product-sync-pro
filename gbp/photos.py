"""Photos management – upload, list, and delete photos."""

from typing import Optional

from googleapiclient.discovery import build
from rich.console import Console
from rich.table import Table

console = Console()

DISCOVERY_URL = "https://mybusiness.googleapis.com/$discovery/rest?version=v4"


def _get_service(creds):
    return build("mybusiness", "v4", credentials=creds, discoveryServiceUrl=DISCOVERY_URL)


def list_photos(creds, location_name: str):
    """List all media items (photos) for a location."""
    service = _get_service(creds)
    response = service.accounts().locations().media().list(parent=location_name).execute()
    items = response.get("mediaItems", [])

    if not items:
        console.print("[yellow]No photos found for this location.[/yellow]")
        return []

    table = Table(title="Photos")
    table.add_column("Media ID", style="green", max_width=25)
    table.add_column("Format", style="cyan")
    table.add_column("Category", style="magenta")
    table.add_column("Description", style="white", max_width=40)
    table.add_column("View URL", style="blue", max_width=40)

    for item in items:
        media_id = item["name"].split("/")[-1]
        fmt = item.get("mediaFormat", "N/A")
        category = item.get("locationAssociation", {}).get("category", "N/A")
        desc = item.get("description", "")[:40]
        url = item.get("googleUrl", "N/A")[:40]
        table.add_row(media_id, fmt, category, desc, url)

    console.print(table)

    console.print(f"\n  Total photos: [bold]{len(items)}[/bold]")
    return items


def upload_photo(creds, location_name: str, source_url: str,
                 category: str = "ADDITIONAL",
                 description: str = ""):
    """Upload a photo from a URL.

    Categories: COVER, PROFILE, LOGO, EXTERIOR, INTERIOR, PRODUCT,
                AT_WORK, FOOD_AND_DRINK, MENU, COMMON_AREA, ROOMS, TEAMS, ADDITIONAL
    """
    service = _get_service(creds)

    body = {
        "mediaFormat": "PHOTO",
        "sourceUrl": source_url,
        "locationAssociation": {"category": category},
    }
    if description:
        body["description"] = description[:1000]

    response = service.accounts().locations().media().create(
        parent=location_name, body=body
    ).execute()

    console.print(f"[green]Photo uploaded successfully![/green]")
    console.print(f"  Media ID: {response['name'].split('/')[-1]}")
    return response


def delete_photo(creds, media_name: str):
    """Delete a photo by its full resource name."""
    service = _get_service(creds)
    service.accounts().locations().media().delete(name=media_name).execute()
    console.print(f"[green]Photo deleted: {media_name}[/green]")


def audit_photos(creds, location_name: str):
    """Audit photo coverage and provide optimization suggestions."""
    service = _get_service(creds)
    response = service.accounts().locations().media().list(parent=location_name).execute()
    items = response.get("mediaItems", [])

    categories_present = set()
    for item in items:
        cat = item.get("locationAssociation", {}).get("category", "")
        if cat:
            categories_present.add(cat)

    recommended_categories = {
        "COVER": "Cover photo (shown prominently in search results)",
        "PROFILE": "Profile photo (your brand identity)",
        "LOGO": "Business logo",
        "EXTERIOR": "Exterior photos (help customers find you)",
        "INTERIOR": "Interior photos (show your space)",
        "PRODUCT": "Product photos (showcase what you sell)",
        "AT_WORK": "At-work photos (show your team in action)",
    }

    console.print("\n[bold cyan]Photo Audit[/bold cyan]\n")
    console.print(f"  Total photos: [bold]{len(items)}[/bold]\n")

    missing = []
    console.print("  [bold]Category Coverage:[/bold]")
    for cat, desc in recommended_categories.items():
        if cat in categories_present:
            console.print(f"    [green]OK[/green]  {desc}")
        else:
            console.print(f"    [red]--[/red]  {desc}")
            missing.append(desc)

    if missing:
        console.print(f"\n  [yellow]Missing {len(missing)} recommended photo categories.[/yellow]")
        console.print("  Businesses with complete photo sets get 42% more direction requests.")
    else:
        console.print(f"\n  [green]All recommended photo categories covered![/green]")

    if len(items) < 10:
        console.print(f"  [yellow]Tip: Aim for at least 10 photos. You currently have {len(items)}.[/yellow]")

    return {
        "total": len(items),
        "categories_present": list(categories_present),
        "missing_categories": [k for k in recommended_categories if k not in categories_present],
    }
