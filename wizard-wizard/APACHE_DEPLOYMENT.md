# Apache Deployment Instructions for winwaiv.ai

## Production Build Summary

The React application has been successfully built for production deployment to **winwaiv.ai**.

### Build Configuration

- **Domain**: `https://winwaiv.ai`
- **Base Path**: `/usecasefinder/`
- **Backend API**: `https://winwaiv.ai/usecasefinder/api`
- **Build Output**: `wizard-wizard/dist/`

### What Was Created

1. **`.env.production`** - Production environment configuration
   - Sets API base URL to `https://winwaiv.ai/usecasefinder/api`

2. **`.htaccess`** - Apache configuration for SPA routing
   - Handles client-side routing
   - Enables compression and caching
   - Sets security headers
   - Configured for `/usecasefinder/` subdirectory

3. **`dist/`** - Production-ready files
   - Optimized and minified JavaScript
   - Compiled CSS with Tailwind
   - Font assets (Comfortaa family)
   - All static assets

## Deployment Steps

### 1. Upload Files to Server

Transfer the contents of the `wizard-wizard/dist/` directory to your Apache server:

```bash
# Option A: Using SCP from your local machine
scp -r wizard-wizard/dist/* user@winwaiv.ai:/var/www/html/usecasefinder/

# Option B: Using rsync (recommended)
rsync -avz --delete wizard-wizard/dist/ user@winwaiv.ai:/var/www/html/usecasefinder/

# Option C: Using FTP/SFTP client (FileZilla, Cyberduck, etc.)
# Upload all files from wizard-wizard/dist/ to /var/www/html/usecasefinder/
```

### 2. Set Correct Permissions

On your Apache server, ensure proper permissions:

```bash
# Connect to your server
ssh user@winwaiv.ai

# Set ownership
sudo chown -R www-data:www-data /var/www/html/usecasefinder

# Set permissions
sudo chmod -R 755 /var/www/html/usecasefinder
sudo chmod 644 /var/www/html/usecasefinder/.htaccess
```

### 3. Enable Required Apache Modules

Ensure these Apache modules are enabled:

```bash
sudo a2enmod rewrite
sudo a2enmod headers
sudo a2enmod deflate
sudo a2enmod expires
sudo systemctl restart apache2
```

### 4. Configure Apache Virtual Host (if needed)

If you need to configure your Apache virtual host, add this to your site configuration:

```apache
<VirtualHost *:80>
    ServerName winwaiv.ai
    DocumentRoot /var/www/html
    
    <Directory /var/www/html/usecasefinder>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
    
    # Optional: Redirect HTTP to HTTPS
    # RewriteEngine On
    # RewriteCond %{HTTPS} off
    # RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</VirtualHost>

<VirtualHost *:443>
    ServerName winwaiv.ai
    DocumentRoot /var/www/html
    
    SSLEngine on
    SSLCertificateFile /path/to/ssl/cert.crt
    SSLCertificateKeyFile /path/to/ssl/private.key
    
    <Directory /var/www/html/usecasefinder>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

### 5. Backend API Configuration

Your frontend expects the backend API at `https://winwaiv.ai/usecasefinder/api`

You need to configure your Python FastAPI backend to be accessible at this URL. Options:

**Option A: Reverse Proxy (Recommended)**

Add to your Apache configuration:

```apache
# Proxy backend API requests
ProxyPass /usecasefinder/api http://localhost:8000
ProxyPassReverse /usecasefinder/api http://localhost:8000

# Enable required modules first:
# sudo a2enmod proxy
# sudo a2enmod proxy_http
```

**Option B: Run Backend on Different Port and Configure CORS**

If running backend on a different server or port, ensure CORS is properly configured in your FastAPI app.

### 6. Test Deployment

1. **Access the frontend**:
   - Navigate to `https://winwaiv.ai/usecasefinder/`

2. **Check browser console**:
   - Open Developer Tools (F12)
   - Look for any errors
   - Verify API calls are reaching `https://winwaiv.ai/usecasefinder/api`

3. **Test functionality**:
   - Fill out the wizard form
   - Verify backend API communication
   - Test PDF report generation

## File Structure on Server

```
/var/www/html/
└── usecasefinder/
    ├── .htaccess              # Apache configuration
    ├── index.html             # Main HTML file
    ├── vite.svg               # Vite icon
    └── assets/
        ├── index-[hash].js    # Main JavaScript bundle
        ├── index-[hash].css   # Main CSS bundle
        └── Comfortaa-*.ttf    # Font files
```

## Troubleshooting

### Issue: 404 errors on refresh
- **Cause**: `.htaccess` not working or `mod_rewrite` not enabled
- **Solution**: Enable `mod_rewrite` and verify `AllowOverride All` in Apache config

### Issue: CSS/JS not loading
- **Cause**: Incorrect permissions or base path mismatch
- **Solution**: Check file permissions and verify `base: '/usecasefinder/'` in build

### Issue: API calls failing
- **Cause**: Backend not accessible or CORS issues
- **Solution**: Verify backend is running and accessible at the configured URL

### Issue: Fonts not displaying correctly
- **Cause**: MIME type issues
- **Solution**: Ensure Apache is serving `.ttf` files with correct MIME type

## Production Checklist

- [x] Build created with production environment variables
- [x] `.htaccess` file included in build
- [x] Files uploaded to `/var/www/html/usecasefinder/`
- [ ] Apache modules enabled (rewrite, headers, deflate, expires)
- [ ] Permissions set correctly (755 directories, 644 files)
- [ ] Backend API configured and accessible
- [ ] SSL certificate installed (recommended)
- [ ] DNS configured correctly for winwaiv.ai
- [ ] Tested in browser with Developer Tools
- [ ] API communication verified

## Quick Deploy Command

If you have SSH access and the directory already exists:

```bash
# From your local machine in the project root
cd /Users/jeremy/Projects/AI/winwaiv/UseCaseToolPublic/wizard-wizard
tar -czf dist.tar.gz -C dist .
scp dist.tar.gz user@winwaiv.ai:/tmp/
ssh user@winwaiv.ai "cd /var/www/html/usecasefinder && sudo tar -xzf /tmp/dist.tar.gz && sudo chown -R www-data:www-data . && sudo chmod -R 755 . && rm /tmp/dist.tar.gz"
rm dist.tar.gz
```

## Need to Rebuild?

If you need to make changes and rebuild:

```bash
cd wizard-wizard
npm run build
# Then re-upload the dist/ contents
```

## Support

For issues with:
- **Frontend**: Check browser console and network tab
- **Backend API**: Check FastAPI logs and server logs
- **Apache**: Check `/var/log/apache2/error.log`
