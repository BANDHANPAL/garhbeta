# Garhbeta WordPress Project

This is a separate WordPress-friendly project generated from the Vite build.

## Folder
- garhbeta-theme/ : install this as a WordPress theme.

## Install on WordPress
1. Zip the garhbeta-theme folder.
2. In WordPress admin: Appearance -> Themes -> Add New -> Upload Theme.
3. Activate **Garhbeta React Theme**.
4. Visit Settings -> Permalinks and click **Save Changes** once (refreshes rewrites).

## Notes
- This package uses built assets from ../dist.
- Routes supported by rewrite rules: /bookings, /bustimetable, /traintimetable, /admin, /food, /foodadmin.
- API requests still go to /api/...; host your backend accordingly.