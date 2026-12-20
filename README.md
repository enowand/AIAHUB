# AIA Hub

AIA Hub is the AiA school sports website. It is a static HTML, CSS, and JavaScript site with Supabase-backed account, registration, and coach features.

## Run it locally

1. Install Python 3 if it is not already installed.
2. Open a terminal in this folder.
3. Run: py -m http.server 8000
4. Open http://localhost:8000/index.html.

Use a local web server instead of opening index.html directly so browser modules and Supabase requests work correctly.

## Supabase

The browser client settings are in supabase-config.js. A Supabase publishable/anon key is intended for browser use; never put a service-role key or SMTP password in this file. Apply the SQL setup files in the Supabase SQL Editor for the features you use, and keep Row Level Security enabled on user data.

For gallery moderation, apply `admin-content-schema.sql` and then
`gallery-moderation-schema.sql` in the Supabase SQL Editor. Admins can remove
uploaded media or hide and restore site photos from Gallery media.

## Media

Large MP4 files use Git LFS. Install Git LFS before cloning so the video files are downloaded:

    git lfs install
    git clone <repository-url>

## Hosting

This repository contains the site source. It is not automatically deployed by cloning or pushing it. Any public hosting should be configured separately and reviewed before publishing student photos or videos.
