"""Profile management – view and update business information."""

from typing import Optional

from rich.console import Console
from rich.table import Table

console = Console()


def list_accounts(account_service):
    """List all Google Business Profile accounts."""
    response = account_service.accounts().list().execute()
    accounts = response.get("accounts", [])

    if not accounts:
        console.print("[yellow]No accounts found.[/yellow]")
        return []

    table = Table(title="Google Business Profile Accounts")
    table.add_column("Account Name", style="cyan")
    table.add_column("Account ID", style="green")
    table.add_column("Type", style="magenta")

    for acct in accounts:
        acct_id = acct["name"].split("/")[-1]
        table.add_row(acct.get("accountName", "N/A"), acct_id, acct.get("type", "N/A"))

    console.print(table)
    return accounts


def list_locations(biz_service, account_id: str):
    """List all locations under an account."""
    parent = f"accounts/{account_id}"
    response = biz_service.accounts().locations().list(
        parent=parent, readMask="name,title,storefrontAddress,websiteUri,phoneNumbers,regularHours"
    ).execute()
    locations = response.get("locations", [])

    if not locations:
        console.print("[yellow]No locations found.[/yellow]")
        return []

    table = Table(title="Locations")
    table.add_column("Name", style="cyan")
    table.add_column("Location ID", style="green")
    table.add_column("Address", style="white")
    table.add_column("Phone", style="magenta")
    table.add_column("Website", style="blue")

    for loc in locations:
        loc_id = loc["name"].split("/")[-1]
        addr = loc.get("storefrontAddress", {})
        address_lines = ", ".join(addr.get("addressLines", []))
        city = addr.get("locality", "")
        state = addr.get("administrativeArea", "")
        address_str = f"{address_lines}, {city}, {state}".strip(", ")
        phone = loc.get("phoneNumbers", {}).get("primaryPhone", "N/A")
        website = loc.get("websiteUri", "N/A")
        table.add_row(loc.get("title", "N/A"), loc_id, address_str, phone, website)

    console.print(table)
    return locations


def get_location_details(biz_service, location_name: str):
    """Get full details for a specific location."""
    response = biz_service.locations().get(
        name=location_name,
        readMask="name,title,storefrontAddress,websiteUri,phoneNumbers,regularHours,"
                 "specialHours,serviceArea,labels,categories,profile,openInfo,metadata"
    ).execute()

    console.print("\n[bold cyan]Location Details[/bold cyan]")
    console.print(f"  Name:       {response.get('title', 'N/A')}")
    console.print(f"  Website:    {response.get('websiteUri', 'N/A')}")

    phone = response.get("phoneNumbers", {}).get("primaryPhone", "N/A")
    console.print(f"  Phone:      {phone}")

    addr = response.get("storefrontAddress", {})
    if addr:
        lines = ", ".join(addr.get("addressLines", []))
        console.print(f"  Address:    {lines}")
        console.print(f"              {addr.get('locality', '')}, {addr.get('administrativeArea', '')} {addr.get('postalCode', '')}")

    categories = response.get("categories", {})
    primary = categories.get("primaryCategory", {}).get("displayName", "N/A")
    console.print(f"  Category:   {primary}")

    additional = categories.get("additionalCategories", [])
    if additional:
        for cat in additional:
            console.print(f"              + {cat.get('displayName', '')}")

    hours = response.get("regularHours", {}).get("periods", [])
    if hours:
        console.print("\n  [bold]Regular Hours:[/bold]")
        for period in hours:
            open_day = period.get("openDay", "")
            open_time = period.get("openTime", {})
            close_time = period.get("closeTime", {})
            open_str = f"{open_time.get('hours', 0):02d}:{open_time.get('minutes', 0):02d}"
            close_str = f"{close_time.get('hours', 0):02d}:{close_time.get('minutes', 0):02d}"
            console.print(f"    {open_day}: {open_str} - {close_str}")

    desc = response.get("profile", {}).get("description", "")
    if desc:
        console.print(f"\n  [bold]Description:[/bold]\n    {desc}")

    return response


def update_location(biz_service, location_name: str, updates: dict, update_mask: str):
    """Update location fields. update_mask is a comma-separated list of field paths."""
    response = biz_service.locations().patch(
        name=location_name,
        updateMask=update_mask,
        body=updates,
    ).execute()
    console.print("[green]Location updated successfully.[/green]")
    return response


def update_description(biz_service, location_name: str, description: str):
    """Update the business description."""
    return update_location(
        biz_service, location_name,
        {"profile": {"description": description}},
        "profile.description",
    )


def update_hours(biz_service, location_name: str, hours_periods: list):
    """Update regular business hours.

    hours_periods: list of dicts like
        {"openDay": "MONDAY", "openTime": {"hours": 9}, "closeTime": {"hours": 17}}
    """
    return update_location(
        biz_service, location_name,
        {"regularHours": {"periods": hours_periods}},
        "regularHours",
    )


def update_phone(biz_service, location_name: str, phone: str):
    """Update the primary phone number."""
    return update_location(
        biz_service, location_name,
        {"phoneNumbers": {"primaryPhone": phone}},
        "phoneNumbers.primaryPhone",
    )


def update_website(biz_service, location_name: str, website: str):
    """Update the website URL."""
    return update_location(
        biz_service, location_name,
        {"websiteUri": website},
        "websiteUri",
    )


def audit_profile(biz_service, location_name: str):
    """Run an optimization audit on a location and report missing/improvable fields."""
    details = biz_service.locations().get(
        name=location_name,
        readMask="name,title,storefrontAddress,websiteUri,phoneNumbers,regularHours,"
                 "specialHours,categories,profile,openInfo,labels"
    ).execute()

    issues = []
    suggestions = []

    if not details.get("profile", {}).get("description"):
        issues.append("Missing business description")
        suggestions.append("Add a keyword-rich description (750 chars max) that highlights your services.")

    desc = details.get("profile", {}).get("description", "")
    if desc and len(desc) < 100:
        issues.append("Business description is very short")
        suggestions.append("Expand your description to at least 250 characters for better SEO.")

    if not details.get("websiteUri"):
        issues.append("No website URL set")
        suggestions.append("Add your website URL to drive traffic from Google Search/Maps.")

    if not details.get("phoneNumbers", {}).get("primaryPhone"):
        issues.append("No primary phone number")
        suggestions.append("Add a local phone number to improve local search ranking.")

    if not details.get("regularHours", {}).get("periods"):
        issues.append("No business hours set")
        suggestions.append("Set your regular hours so customers know when you're open.")

    categories = details.get("categories", {})
    if not categories.get("primaryCategory"):
        issues.append("No primary category set")
        suggestions.append("Set a primary business category that best describes your business.")

    if not categories.get("additionalCategories"):
        suggestions.append("Add additional categories to appear in more relevant searches.")

    if not details.get("storefrontAddress"):
        issues.append("No address set")
        suggestions.append("Add your business address for local search visibility.")

    console.print("\n[bold cyan]Profile Optimization Audit[/bold cyan]")
    console.print(f"  Location: {details.get('title', 'N/A')}\n")

    if not issues and not suggestions:
        console.print("  [green]Your profile looks great! All key fields are filled.[/green]")
    else:
        if issues:
            console.print("  [bold red]Issues:[/bold red]")
            for i, issue in enumerate(issues, 1):
                console.print(f"    {i}. {issue}")

        if suggestions:
            console.print(f"\n  [bold yellow]Suggestions:[/bold yellow]")
            for i, sug in enumerate(suggestions, 1):
                console.print(f"    {i}. {sug}")

    completeness = max(0, 100 - len(issues) * 15 - len(suggestions) * 5)
    console.print(f"\n  [bold]Profile Completeness Score: {completeness}%[/bold]")

    return {"issues": issues, "suggestions": suggestions, "completeness": completeness}
