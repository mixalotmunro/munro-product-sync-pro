"""Insights & analytics – performance metrics from Google Business Profile."""

from datetime import datetime, timedelta
from typing import Optional

from rich.console import Console
from rich.table import Table

console = Console()


def get_daily_metrics(perf_service, location_name: str, days: int = 30):
    """Fetch daily performance metrics for a location.

    Uses the Business Profile Performance API.
    """
    end_date = datetime.utcnow().date()
    start_date = end_date - timedelta(days=days)

    daily_range = {
        "startDate": {"year": start_date.year, "month": start_date.month, "day": start_date.day},
        "endDate": {"year": end_date.year, "month": end_date.month, "day": end_date.day},
    }

    metrics = [
        "BUSINESS_IMPRESSIONS_DESKTOP_MAPS",
        "BUSINESS_IMPRESSIONS_DESKTOP_SEARCH",
        "BUSINESS_IMPRESSIONS_MOBILE_MAPS",
        "BUSINESS_IMPRESSIONS_MOBILE_SEARCH",
        "BUSINESS_DIRECTION_REQUESTS",
        "CALL_CLICKS",
        "WEBSITE_CLICKS",
        "BUSINESS_BOOKINGS",
        "BUSINESS_CONVERSATIONS",
    ]

    response = perf_service.locations().fetchMultiDailyMetricsTimeSeries(
        location=location_name,
        body={
            "dailyMetrics": metrics,
            "dailyRange": daily_range,
        },
    ).execute()

    return response


def display_performance_summary(perf_service, location_name: str, days: int = 30):
    """Fetch and display a human-readable performance summary."""
    try:
        response = get_daily_metrics(perf_service, location_name, days)
    except Exception as e:
        console.print(f"[red]Error fetching performance data: {e}[/red]")
        console.print("[yellow]Note: Performance API may not be available for all account types.[/yellow]")
        return None

    results = response.get("multiDailyMetricTimeSeries", [])

    totals = {}
    for series_group in results:
        metric = series_group.get("dailyMetricTimeSeries", {}).get("dailyMetric", "UNKNOWN")
        time_series = series_group.get("dailyMetricTimeSeries", {}).get("timeSeries", {})
        data_points = time_series.get("datedValues", [])
        total = sum(int(dp.get("value", 0)) for dp in data_points)
        totals[metric] = total

    console.print(f"\n[bold cyan]Performance Summary (Last {days} Days)[/bold cyan]\n")

    table = Table()
    table.add_column("Metric", style="cyan")
    table.add_column("Count", style="bold green", justify="right")

    friendly_names = {
        "BUSINESS_IMPRESSIONS_DESKTOP_MAPS": "Desktop Maps Views",
        "BUSINESS_IMPRESSIONS_DESKTOP_SEARCH": "Desktop Search Views",
        "BUSINESS_IMPRESSIONS_MOBILE_MAPS": "Mobile Maps Views",
        "BUSINESS_IMPRESSIONS_MOBILE_SEARCH": "Mobile Search Views",
        "BUSINESS_DIRECTION_REQUESTS": "Direction Requests",
        "CALL_CLICKS": "Phone Call Clicks",
        "WEBSITE_CLICKS": "Website Clicks",
        "BUSINESS_BOOKINGS": "Bookings",
        "BUSINESS_CONVERSATIONS": "Messages/Conversations",
    }

    total_impressions = 0
    total_actions = 0

    for metric, count in totals.items():
        name = friendly_names.get(metric, metric)
        table.add_row(name, f"{count:,}")

        if "IMPRESSIONS" in metric:
            total_impressions += count
        elif metric in ("BUSINESS_DIRECTION_REQUESTS", "CALL_CLICKS", "WEBSITE_CLICKS",
                        "BUSINESS_BOOKINGS"):
            total_actions += count

    console.print(table)

    console.print(f"\n  Total Impressions: [bold]{total_impressions:,}[/bold]")
    console.print(f"  Total Actions:     [bold]{total_actions:,}[/bold]")

    if total_impressions > 0:
        conversion = (total_actions / total_impressions) * 100
        console.print(f"  Conversion Rate:   [bold]{conversion:.2f}%[/bold]")

    console.print(f"\n[bold yellow]Optimization Tips:[/bold yellow]")
    if total_impressions == 0:
        console.print("  - No impression data yet. Ensure your profile is published and verified.")
    else:
        if totals.get("WEBSITE_CLICKS", 0) == 0:
            console.print("  - No website clicks recorded. Add a compelling website link.")
        if totals.get("CALL_CLICKS", 0) == 0:
            console.print("  - No phone clicks. Make sure your phone number is prominent.")
        if totals.get("BUSINESS_DIRECTION_REQUESTS", 0) == 0:
            console.print("  - No direction requests. Verify your address is correct.")
        mobile_impr = totals.get("BUSINESS_IMPRESSIONS_MOBILE_MAPS", 0) + \
                      totals.get("BUSINESS_IMPRESSIONS_MOBILE_SEARCH", 0)
        desktop_impr = totals.get("BUSINESS_IMPRESSIONS_DESKTOP_MAPS", 0) + \
                       totals.get("BUSINESS_IMPRESSIONS_DESKTOP_SEARCH", 0)
        if mobile_impr > desktop_impr * 2:
            console.print("  - Most views are mobile. Ensure your website is mobile-friendly.")

    return {
        "totals": totals,
        "total_impressions": total_impressions,
        "total_actions": total_actions,
    }
