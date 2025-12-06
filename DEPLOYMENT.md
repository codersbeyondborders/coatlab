# Deployment Guide for Subfolder Installation

This guide explains how to deploy the CoAT Lab application to a shared server under the `/coatlab/` subfolder.

## Configuration

The application is already configured with `base: '/coatlab/'` in `vite.config.ts`. This ensures all assets and routes work correctly when deployed to a subfolder.

## Asset Handling

### Current Setup

- All asset references use the `getAssetUrl()` utility function from `utils/assets.ts`
- This function automatically prefixes asset paths with the base URL (`/coatlab/`)
- Assets should be placed in the `public/` folder (or moved there if currently in `assets/`)

### Moving Assets to Public Folder

If your assets are currently in an `assets/` folder at the root, you should move them to `public/assets/`:

```bash
# Move assets folder to public
mv assets public/assets
```

### Asset References

All asset references in the codebase have been updated to use `getAssetUrl()`:

- **Images**: `getAssetUrl('/assets/images/competitions/...')`
- **Downloads**: `getAssetUrl('/assets/downloads/manuals/...')`
- **PDFs**: `getAssetUrl('/assets/downloads/competitions/...')`

## Build Process

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **The `dist/` folder** will contain:
   - `index.html` with correct base path references
   - `assets/` folder with bundled JavaScript and CSS
   - All files from `public/` folder (including your assets)

3. **Deploy the entire `dist/` folder** to your server's `/coatlab/` directory

## Server Configuration

### Apache (.htaccess)

If using Apache, create a `.htaccess` file in the `/coatlab/` directory:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /coatlab/
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /coatlab/index.html [L]
</IfModule>
```

### Nginx

For Nginx, add this configuration:

```nginx
location /coatlab/ {
  alias /path/to/your/dist/;
  try_files $uri $uri/ /coatlab/index.html;
  
  # Cache static assets
  location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|webp|pdf|zip)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }
}
```

## Verification

After deployment, verify:

1. **Main page loads**: `https://yourserver.com/coatlab/`
2. **Assets load correctly**: Check browser DevTools Network tab for 200 status codes
3. **Routes work**: Navigate through the app and ensure all pages load
4. **Downloads work**: Test downloading PDFs and other files

## Troubleshooting

### Assets return 404

- Ensure assets are in the `public/` folder (not `assets/` at root)
- Verify the base path in `vite.config.ts` matches your deployment path
- Check that the server is serving files from the correct directory

### Routes don't work

- Ensure your server is configured for client-side routing (see server configuration above)
- Verify the base path is correct in `vite.config.ts`

### Images don't display

- Check that image paths use `getAssetUrl()` function
- Verify images exist in `public/assets/images/`
- Check browser console for 404 errors

## Development vs Production

- **Development**: `npm run dev` - Works with base path automatically
- **Production**: `npm run build` - Creates optimized build in `dist/` folder

The base path configuration works in both environments, so you can test locally before deploying.

