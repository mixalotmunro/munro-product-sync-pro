"""Reviews management – fetch, analyze, and respond to reviews."""

from collections import Counter
from typing import Optional

from googleapiclient.discovery import build
from rich.console import Console
from rich.table import Table

console = Console()

DISCOVERY_URL = "https://mybusiness.googleapis.com/$discovery/rest?version=v4"


def _get_service(creds):
    return build("mybusiness", "v4", credentials=creds, discoveryServiceUrl=DISCOVERY_URL)


def list_reviews(creds, location_name: str, page_size: int = 20):
    """Fetch recent reviews for a location."""
    service = _get_service(creds)
    response = service.accounts().locations().reviews().list(
        parent=location_name, pageSize=page_size, orderBy="updateTime desc"
    ).execute()
    reviews = response.get("reviews", [])

    if not reviews:
        console.print("[yellow]No reviews found.[/yellow]")
        return []

    table = Table(title="Customer Reviews")
    table.add_column("Rating", style="bold", justify="center")
    table.add_column("Reviewer", style="cyan", max_width=20)
    table.add_column("Comment", style="white", max_width=60)
    table.add_column("Date", style="blue")
    table.add_column("Replied", style="magenta", justify="center")

    for review in reviews:
        rating = review.get("starRating", "N/A")
        stars = _stars_display(rating)
        reviewer = review.get("reviewer", {}).get("displayName", "Anonymous")
        comment = review.get("comment", "(no comment)")[:60]
        date = review.get("updateTime", "N/A")[:10]
        replied = "Yes" if review.get("reviewReply") else "No"
        table.add_row(stars, reviewer, comment, date, replied)

    console.print(table)

    avg = response.get("averageRating", 0)
    total = response.get("totalReviewCount", 0)
    console.print(f"\n  Average Rating: [bold]{avg:.1f}[/bold] / 5.0  |  Total Reviews: [bold]{total}[/bold]")

    return reviews


def reply_to_review(creds, review_name: str, reply_text: str):
    """Reply to a specific review."""
    service = _get_service(creds)
    service.accounts().locations().reviews().updateReply(
        name=review_name,
        body={"comment": reply_text},
    ).execute()
    console.print(f"[green]Reply posted successfully.[/green]")


def delete_reply(creds, review_name: str):
    """Delete an existing reply to a review."""
    service = _get_service(creds)
    service.accounts().locations().reviews().deleteReply(name=review_name).execute()
    console.print(f"[green]Reply deleted.[/green]")


def analyze_reviews(creds, location_name: str, page_size: int = 50):
    """Analyze review sentiment and provide optimization insights."""
    service = _get_service(creds)
    response = service.accounts().locations().reviews().list(
        parent=location_name, pageSize=page_size, orderBy="updateTime desc"
    ).execute()
    reviews = response.get("reviews", [])

    if not reviews:
        console.print("[yellow]No reviews to analyze.[/yellow]")
        return {}

    ratings = Counter()
    unanswered = []
    negative_unreplied = []

    for review in reviews:
        star = review.get("starRating", "STAR_RATING_UNSPECIFIED")
        ratings[star] += 1

        has_reply = bool(review.get("reviewReply"))
        if not has_reply:
            unanswered.append(review)
            if star in ("ONE", "TWO"):
                negative_unreplied.append(review)

    console.print("\n[bold cyan]Review Analysis[/bold cyan]\n")

    avg = response.get("averageRating", 0)
    total = response.get("totalReviewCount", 0)
    console.print(f"  Average Rating: [bold]{avg:.1f}[/bold] / 5.0")
    console.print(f"  Total Reviews:  [bold]{total}[/bold]\n")

    console.print("  [bold]Rating Distribution:[/bold]")
    rating_order = ["FIVE", "FOUR", "THREE", "TWO", "ONE"]
    for r in rating_order:
        count = ratings.get(r, 0)
        bar = "#" * count
        console.print(f"    {_stars_display(r)} : {count:3d}  {bar}")

    console.print(f"\n  [bold]Response Stats:[/bold]")
    replied = len(reviews) - len(unanswered)
    rate = (replied / len(reviews) * 100) if reviews else 0
    console.print(f"    Replied:    {replied}/{len(reviews)} ({rate:.0f}%)")
    console.print(f"    Unanswered: {len(unanswered)}")

    if negative_unreplied:
        console.print(f"\n  [bold red]Action Required: {len(negative_unreplied)} negative review(s) without replies![/bold red]")
        for review in negative_unreplied[:5]:
            reviewer = review.get("reviewer", {}).get("displayName", "Anonymous")
            comment = review.get("comment", "(no comment)")[:80]
            console.print(f"    - {reviewer}: \"{comment}\"")

    console.print("\n  [bold yellow]Optimization Tips:[/bold yellow]")
    if rate < 80:
        console.print("    - Respond to more reviews (aim for 100% response rate)")
    if negative_unreplied:
        console.print("    - Prioritize replying to negative reviews within 24 hours")
    if avg < 4.0:
        console.print("    - Focus on service improvements highlighted in negative reviews")
    if total < 20:
        console.print("    - Encourage satisfied customers to leave reviews")
    if avg >= 4.5 and rate >= 90:
        console.print("    - Great job! Maintain consistency and keep engaging with reviewers")

    return {
        "average": avg,
        "total": total,
        "distribution": dict(ratings),
        "response_rate": rate,
        "unanswered_count": len(unanswered),
        "negative_unreplied_count": len(negative_unreplied),
    }


def _stars_display(rating: str) -> str:
    """Convert API rating enum to star display."""
    mapping = {"ONE": "1", "TWO": "2", "THREE": "3", "FOUR": "4", "FIVE": "5"}
    num = mapping.get(rating, rating)
    return f"{num}/5"
