#!/usr/bin/env python3
"""Munro Product Sync Pro – Google Business Profile Optimization CLI."""

import os
import sys

import click
from dotenv import load_dotenv
from rich.console import Console

from gbp.auth import (
    get_business_profile_service,
    get_account_management_service,
    get_credentials,
    get_performance_service,
)

load_dotenv()
console = Console()


def _get_creds():
    secrets_file = os.getenv("GOOGLE_CLIENT_SECRETS_FILE", "credentials.json")
    return get_credentials(secrets_file)


def _resolve_location(ctx) -> str:
    """Resolve the full location resource name from env or CLI options."""
    account_id = ctx.obj.get("account_id") or os.getenv("GOOGLE_ACCOUNT_ID")
    location_id = ctx.obj.get("location_id") or os.getenv("GOOGLE_LOCATION_ID")

    if not account_id or not location_id:
        console.print("[red]Account ID and Location ID are required.[/red]")
        console.print("Set them via --account / --location flags, or in your .env file.")
        console.print("Run 'python main.py profile accounts' to list your accounts.")
        sys.exit(1)

    return f"accounts/{account_id}/locations/{location_id}"


# ── Main group ──────────────────────────────────────────────────────────────

@click.group()
@click.option("--account", "account_id", default=None, help="Google account ID")
@click.option("--location", "location_id", default=None, help="Google location ID")
@click.pass_context
def cli(ctx, account_id, location_id):
    """Munro Product Sync Pro – Google Business Profile Optimization Tool."""
    ctx.ensure_object(dict)
    ctx.obj["account_id"] = account_id
    ctx.obj["location_id"] = location_id


# ── Auth ────────────────────────────────────────────────────────────────────

@cli.command()
def auth():
    """Authenticate with Google (opens browser for OAuth consent)."""
    try:
        _get_creds()
        console.print("[green]Authentication successful! Token saved.[/green]")
    except Exception as e:
        console.print(f"[red]Authentication failed: {e}[/red]")
        sys.exit(1)


# ── Profile commands ────────────────────────────────────────────────────────

@cli.group()
def profile():
    """Manage your business profile information."""
    pass


@profile.command("accounts")
def profile_accounts():
    """List all Google Business Profile accounts."""
    from gbp.profile import list_accounts
    creds = _get_creds()
    svc = get_account_management_service(creds)
    list_accounts(svc)


@profile.command("locations")
@click.pass_context
def profile_locations(ctx):
    """List all locations under your account."""
    from gbp.profile import list_locations
    account_id = ctx.obj.get("account_id") or os.getenv("GOOGLE_ACCOUNT_ID")
    if not account_id:
        console.print("[red]Account ID required. Use --account or set GOOGLE_ACCOUNT_ID.[/red]")
        sys.exit(1)
    creds = _get_creds()
    svc = get_business_profile_service(creds)
    list_locations(svc, account_id)


@profile.command("details")
@click.pass_context
def profile_details(ctx):
    """Show detailed info for your location."""
    from gbp.profile import get_location_details
    creds = _get_creds()
    svc = get_business_profile_service(creds)
    location = _resolve_location(ctx)
    get_location_details(svc, location)


@profile.command("audit")
@click.pass_context
def profile_audit(ctx):
    """Run an optimization audit on your profile."""
    from gbp.profile import audit_profile
    creds = _get_creds()
    svc = get_business_profile_service(creds)
    location = _resolve_location(ctx)
    audit_profile(svc, location)


@profile.command("set-description")
@click.argument("description")
@click.pass_context
def profile_set_description(ctx, description):
    """Update your business description."""
    from gbp.profile import update_description
    creds = _get_creds()
    svc = get_business_profile_service(creds)
    location = _resolve_location(ctx)
    update_description(svc, location, description)


@profile.command("set-phone")
@click.argument("phone")
@click.pass_context
def profile_set_phone(ctx, phone):
    """Update your primary phone number."""
    from gbp.profile import update_phone
    creds = _get_creds()
    svc = get_business_profile_service(creds)
    location = _resolve_location(ctx)
    update_phone(svc, location, phone)


@profile.command("set-website")
@click.argument("url")
@click.pass_context
def profile_set_website(ctx, url):
    """Update your website URL."""
    from gbp.profile import update_website
    creds = _get_creds()
    svc = get_business_profile_service(creds)
    location = _resolve_location(ctx)
    update_website(svc, location, url)


# ── Posts commands ──────────────────────────────────────────────────────────

@cli.group()
def posts():
    """Manage Google Business posts."""
    pass


@posts.command("list")
@click.option("--limit", default=10, help="Number of posts to show")
@click.pass_context
def posts_list(ctx, limit):
    """List recent posts."""
    from gbp.posts import list_posts
    creds = _get_creds()
    location = _resolve_location(ctx)
    list_posts(creds, location, page_size=limit)


@posts.command("create")
@click.argument("text")
@click.option("--cta-url", default=None, help="Call-to-action URL")
@click.option("--photo-url", default=None, help="Photo URL to attach")
@click.pass_context
def posts_create(ctx, text, cta_url, photo_url):
    """Create a new update post."""
    from gbp.posts import create_update_post
    creds = _get_creds()
    location = _resolve_location(ctx)
    create_update_post(creds, location, text, cta_url=cta_url, photo_url=photo_url)


@posts.command("offer")
@click.argument("text")
@click.option("--coupon", default=None, help="Coupon code")
@click.option("--url", "redeem_url", default=None, help="Redemption URL")
@click.option("--start", "start_date", default=None, help="Start date (YYYY-MM-DD)")
@click.option("--end", "end_date", default=None, help="End date (YYYY-MM-DD)")
@click.pass_context
def posts_offer(ctx, text, coupon, redeem_url, start_date, end_date):
    """Create an offer post."""
    from gbp.posts import create_offer_post
    creds = _get_creds()
    location = _resolve_location(ctx)
    create_offer_post(creds, location, text, coupon_code=coupon,
                      redeem_url=redeem_url, start_date=start_date, end_date=end_date)


@posts.command("delete")
@click.argument("post_name")
@click.pass_context
def posts_delete(ctx, post_name):
    """Delete a post by its resource name."""
    from gbp.posts import delete_post
    creds = _get_creds()
    delete_post(creds, post_name)


# ── Reviews commands ────────────────────────────────────────────────────────

@cli.group()
def reviews():
    """Manage and analyze customer reviews."""
    pass


@reviews.command("list")
@click.option("--limit", default=20, help="Number of reviews to show")
@click.pass_context
def reviews_list(ctx, limit):
    """List recent reviews."""
    from gbp.reviews import list_reviews
    creds = _get_creds()
    location = _resolve_location(ctx)
    list_reviews(creds, location, page_size=limit)


@reviews.command("reply")
@click.argument("review_name")
@click.argument("reply_text")
@click.pass_context
def reviews_reply(ctx, review_name, reply_text):
    """Reply to a review."""
    from gbp.reviews import reply_to_review
    creds = _get_creds()
    reply_to_review(creds, review_name, reply_text)


@reviews.command("analyze")
@click.option("--limit", default=50, help="Number of reviews to analyze")
@click.pass_context
def reviews_analyze(ctx, limit):
    """Analyze reviews and get optimization insights."""
    from gbp.reviews import analyze_reviews
    creds = _get_creds()
    location = _resolve_location(ctx)
    analyze_reviews(creds, location, page_size=limit)


# ── Photos commands ─────────────────────────────────────────────────────────

@cli.group()
def photos():
    """Manage business photos."""
    pass


@photos.command("list")
@click.pass_context
def photos_list(ctx):
    """List all photos for your location."""
    from gbp.photos import list_photos
    creds = _get_creds()
    location = _resolve_location(ctx)
    list_photos(creds, location)


@photos.command("upload")
@click.argument("source_url")
@click.option("--category", default="ADDITIONAL",
              help="Photo category: COVER, PROFILE, LOGO, EXTERIOR, INTERIOR, PRODUCT, AT_WORK, etc.")
@click.option("--description", default="", help="Photo description")
@click.pass_context
def photos_upload(ctx, source_url, category, description):
    """Upload a photo from a URL."""
    from gbp.photos import upload_photo
    creds = _get_creds()
    location = _resolve_location(ctx)
    upload_photo(creds, location, source_url, category=category.upper(), description=description)


@photos.command("delete")
@click.argument("media_name")
@click.pass_context
def photos_delete(ctx, media_name):
    """Delete a photo by its resource name."""
    from gbp.photos import delete_photo
    creds = _get_creds()
    delete_photo(creds, media_name)


@photos.command("audit")
@click.pass_context
def photos_audit(ctx):
    """Audit photo coverage and get suggestions."""
    from gbp.photos import audit_photos
    creds = _get_creds()
    location = _resolve_location(ctx)
    audit_photos(creds, location)


# ── Insights commands ───────────────────────────────────────────────────────

@cli.group()
def insights():
    """View performance analytics and insights."""
    pass


@insights.command("summary")
@click.option("--days", default=30, help="Number of days to analyze")
@click.pass_context
def insights_summary(ctx, days):
    """Show performance summary for the last N days."""
    from gbp.insights import display_performance_summary
    creds = _get_creds()
    svc = get_performance_service(creds)
    location = _resolve_location(ctx)
    display_performance_summary(svc, location, days=days)


# ── Full optimization command ───────────────────────────────────────────────

@cli.command()
@click.pass_context
def optimize(ctx):
    """Run a full optimization audit (profile + photos + reviews + insights)."""
    from gbp.profile import audit_profile
    from gbp.photos import audit_photos
    from gbp.reviews import analyze_reviews
    from gbp.insights import display_performance_summary

    creds = _get_creds()
    location = _resolve_location(ctx)

    console.print("\n[bold]========================================[/bold]")
    console.print("[bold]  Munro Product Sync Pro – Full Audit   [/bold]")
    console.print("[bold]========================================[/bold]\n")

    # 1. Profile audit
    console.rule("[bold cyan]Profile Audit[/bold cyan]")
    biz_svc = get_business_profile_service(creds)
    audit_profile(biz_svc, location)

    # 2. Photos audit
    console.rule("[bold cyan]Photos Audit[/bold cyan]")
    audit_photos(creds, location)

    # 3. Reviews analysis
    console.rule("[bold cyan]Reviews Analysis[/bold cyan]")
    analyze_reviews(creds, location)

    # 4. Performance insights
    console.rule("[bold cyan]Performance Insights[/bold cyan]")
    perf_svc = get_performance_service(creds)
    display_performance_summary(perf_svc, location)

    console.print("\n[bold green]Full optimization audit complete![/bold green]")


if __name__ == "__main__":
    cli()
