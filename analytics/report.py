"""GA4 + Search Console report per hostname (last 30 days).

Usage (from this folder):
  python -m venv .venv
  .venv\\Scripts\\pip install -r requirements.txt
  .venv\\Scripts\\python report.py
"""

import csv
import datetime as dt
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlparse

from google.analytics.data_v1beta import BetaAnalyticsDataClient
from google.analytics.data_v1beta.types import DateRange, Dimension, Metric, RunReportRequest
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

HERE = Path(__file__).resolve().parent
TOKEN = HERE / "token.json"
REPORT = HERE / "report.csv"
SCOPES = [
    "https://www.googleapis.com/auth/analytics.readonly",
    "https://www.googleapis.com/auth/webmasters.readonly",
]
GA4_PROPERTY = "564201204"
GSC_SITE = "sc-domain:harunakajima.com"
DAYS = 30


def credentials() -> Credentials:
    creds = Credentials.from_authorized_user_file(str(TOKEN), SCOPES) if TOKEN.exists() else None
    if creds and creds.valid:
        return creds
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
    else:
        secrets = sorted(HERE.glob("client_secret*.json"))
        if not secrets:
            raise SystemExit(f"client_secret*.json not found in {HERE}")
        creds = InstalledAppFlow.from_client_secrets_file(str(secrets[0]), SCOPES).run_local_server(port=0)
    TOKEN.write_text(creds.to_json(), encoding="utf-8")
    return creds


def ga4_report(creds, start: str, end: str, dims: list[str], metrics: list[str]):
    client = BetaAnalyticsDataClient(credentials=creds)
    rows, offset = [], 0
    while True:
        res = client.run_report(
            RunReportRequest(
                property=f"properties/{GA4_PROPERTY}",
                date_ranges=[DateRange(start_date=start, end_date=end)],
                dimensions=[Dimension(name=d) for d in dims],
                metrics=[Metric(name=m) for m in metrics],
                limit=100000,
                offset=offset,
            )
        )
        for r in res.rows:
            rows.append(([v.value for v in r.dimension_values], [int(float(v.value)) for v in r.metric_values]))
        offset += len(res.rows)
        if not res.rows or offset >= res.row_count:
            return rows


def gsc_by_host(creds, start: str, end: str):
    svc = build("searchconsole", "v1", credentials=creds, cache_discovery=False)
    totals = defaultdict(lambda: [0, 0])
    start_row = 0
    while True:
        res = svc.searchanalytics().query(
            siteUrl=GSC_SITE,
            body={"startDate": start, "endDate": end, "dimensions": ["page"], "rowLimit": 25000, "startRow": start_row},
        ).execute()
        rows = res.get("rows", [])
        for r in rows:
            host = urlparse(r["keys"][0]).hostname or "(unknown)"
            totals[host][0] += int(r["clicks"])
            totals[host][1] += int(r["impressions"])
        if len(rows) < 25000:
            return totals
        start_row += len(rows)


def main():
    creds = credentials()
    end = dt.date.today() - dt.timedelta(days=1)
    start = end - dt.timedelta(days=DAYS - 1)
    s, e = start.isoformat(), end.isoformat()

    ga = {h: m for (h,), m in ga4_report(creds, s, e, ["hostName"], ["activeUsers", "screenPageViews"])}
    countries = defaultdict(list)
    for (host, country), (users,) in ga4_report(creds, s, e, ["hostName", "country"], ["activeUsers"]):
        countries[host].append((users, country))
    gsc = gsc_by_host(creds, s, e)

    rows = []
    for host in set(ga) | set(gsc):
        users, views = ga.get(host, (0, 0))
        top = ", ".join(f"{c}({u})" for u, c in sorted(countries.get(host, []), reverse=True)[:3])
        clicks, impressions = gsc.get(host, (0, 0))
        rows.append([host, users, views, top, clicks, impressions])
    rows.sort(key=lambda r: (-r[1], -r[5], r[0]))

    header = ["ホスト名", "アクティブユーザー(GA4)", "表示回数(GA4)", "上位3カ国", "検索クリック(GSC)", "検索表示回数(GSC)"]
    print(f"期間: {s} 〜 {e}\n")
    print("| " + " | ".join(header) + " |")
    print("|" + "|".join(["---", "---:", "---:", "---", "---:", "---:"]) + "|")
    for r in rows:
        print("| " + " | ".join(str(v) for v in r) + " |")

    with REPORT.open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)
    print(f"\nSaved: {REPORT}")


if __name__ == "__main__":
    main()
