# Munro Product Sync Pro

Google Business Profile optimization CLI tool. Manage your business profile, posts, reviews, photos, and performance analytics from the command line.

## Setup

### 1. Install dependencies

```bash
pip install -r requirements.txt
```

### 2. Google Cloud credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project (or select existing)
3. Enable these APIs:
   - **My Business Business Information API**
   - **My Business Account Management API**
   - **Business Profile Performance API**
4. Go to **APIs & Services > Credentials**
5. Create an **OAuth 2.0 Client ID** (Desktop application)
6. Download the JSON and save it as `credentials.json` in the project root

### 3. Configure environment

```bash
cp .env.example .env
# Edit .env with your account/location IDs (optional – you can use CLI flags instead)
```

### 4. Authenticate

```bash
python main.py auth
```

This opens your browser for Google OAuth consent. A `token.json` file will be saved for future use.

## Usage

### Find your account and location IDs

```bash
python main.py profile accounts
python main.py --account YOUR_ACCOUNT_ID profile locations
```

### Profile management

```bash
# View profile details
python main.py --account ACCT --location LOC profile details

# Run optimization audit
python main.py --account ACCT --location LOC profile audit

# Update fields
python main.py --account ACCT --location LOC profile set-description "Your new description"
python main.py --account ACCT --location LOC profile set-phone "+15551234567"
python main.py --account ACCT --location LOC profile set-website "https://example.com"
```

### Posts

```bash
# List posts
python main.py --account ACCT --location LOC posts list

# Create an update post
python main.py --account ACCT --location LOC posts create "Check out our new products!"

# Create with call-to-action and photo
python main.py --account ACCT --location LOC posts create "Visit us today!" \
  --cta-url "https://example.com/promo" \
  --photo-url "https://example.com/photo.jpg"

# Create an offer post
python main.py --account ACCT --location LOC posts offer "20% off this week!" \
  --coupon SAVE20 --start 2025-03-01 --end 2025-03-07
```

### Reviews

```bash
# List recent reviews
python main.py --account ACCT --location LOC reviews list

# Analyze reviews
python main.py --account ACCT --location LOC reviews analyze

# Reply to a review
python main.py reviews reply "accounts/ACCT/locations/LOC/reviews/REVIEW_ID" "Thank you!"
```

### Photos

```bash
# List photos
python main.py --account ACCT --location LOC photos list

# Upload a photo
python main.py --account ACCT --location LOC photos upload "https://example.com/photo.jpg" \
  --category EXTERIOR --description "Our storefront"

# Run photo audit
python main.py --account ACCT --location LOC photos audit
```

### Performance insights

```bash
# Last 30 days summary
python main.py --account ACCT --location LOC insights summary

# Last 90 days
python main.py --account ACCT --location LOC insights summary --days 90
```

### Full optimization audit

```bash
python main.py --account ACCT --location LOC optimize
```

Runs profile audit + photo audit + review analysis + performance insights in one command.
