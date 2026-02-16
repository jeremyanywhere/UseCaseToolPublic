# Production Deployment Guide for winwaiv.ai/usecasefinder

## Changes Made for Production

All files have been updated to support deployment at `winwaiv.ai/usecasefinder`:

✅ **main.py** - Added CORS support for winwaiv.ai domain
✅ **vite.config.ts** - Added base path `/usecasefinder/`
✅ **App.tsx** - Added basename `/usecasefinder` to BrowserRouter
✅ **wizard-wizard/Dockerfile** - Updated nginx config for subpath routing
✅ **docker-compose.yml** - Added production API URL comment

## Deployment Steps

### Step 1: Transfer Files to Server

```bash
# Sync project files to your server (exclude node_modules and build artifacts)
rsync -av --exclude 'node_modules' \
          --exclude '.git' \
          --exclude 'wizard-wizard/dist' \
          --exclude '*.pyc' \
          --exclude '__pycache__' \
          ./ user@your-server:/path/to/deployment/
```

### Step 2: Prepare Server Environment

On your server, ensure these files exist:

```bash
cd /path/to/deployment/

# 1. Create .env file with your OpenAI API key
cat > .env << EOF
OPENAI_API_KEY=your_openai_api_key_here
EOF

# 2. Ensure token.json exists (copy from local if needed)
# This file contains your Google OAuth credentials
ls -l token.json

# 3. Ensure config.json exists with TEMPLATE_ID and LOG_ID
ls -l config.json

# 4. Set proper permissions
chmod 600 token.json .env
```

### Step 3: Build for Production

Build the Docker containers with production API URL:

```bash
# Build backend
docker build -t usecase-backend:prod .

# Build frontend with production API URL
docker build \
  --build-arg VITE_API_BASE_URL=https://winwaiv.ai/api \
  -t usecase-frontend:prod \
  ./wizard-wizard
```

### Step 4: Run Containers

Create a production `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  backend:
    image: usecase-backend:prod
    container_name: usecase-backend-prod
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    volumes:
      - ./token.json:/app/token.json:ro
      - ./config.json:/app/config.json:ro
    ports:
      - "127.0.0.1:8000:8000"  # Only expose to localhost
    restart: unless-stopped

  frontend:
    image: usecase-frontend:prod
    container_name: usecase-frontend-prod
    ports:
      - "127.0.0.1:8080:80"  # Only expose to localhost
    depends_on:
      - backend
    restart: unless-stopped

networks:
  default:
    name: usecase-network-prod
```

Start the containers:

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Step 5: Configure Nginx Reverse Proxy

Add this configuration to your main Nginx config (usually at `/etc/nginx/sites-available/winwaiv.ai`):

```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name winwaiv.ai;

    # SSL Configuration (use certbot to generate)
    ssl_certificate /etc/letsencrypt/live/winwaiv.ai/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/winwaiv.ai/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Redirect HTTP to HTTPS
    if ($scheme = http) {
        return 301 https://$server_name$request_uri;
    }

    # Frontend - React app at /usecasefinder
    location /usecasefinder {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # For WebSocket support (if needed)
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    # Backend API at /api
    location /api {
        # Remove /api prefix when proxying to backend
        rewrite ^/api/(.*) /$1 break;
        
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeout settings for long-running AI requests
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # Your other existing configurations...
}
```

Apply the configuration:

```bash
# Test nginx configuration
sudo nginx -t

# Reload nginx
sudo systemctl reload nginx
```

### Step 6: Set Up SSL with Let's Encrypt

If you don't have SSL certificates yet:

```bash
# Install certbot
sudo apt update
sudo apt install certbot python3-certbot-nginx

# Get certificate for winwaiv.ai
sudo certbot --nginx -d winwaiv.ai

# Auto-renewal is set up automatically
```

## Testing Your Deployment

After deployment, test these URLs:

1. **Frontend**: https://winwaiv.ai/usecasefinder
2. **Backend Health**: https://winwaiv.ai/api/ping
3. **Complete Flow**: Fill out the wizard and generate a report

## Environment Variables Summary

### Backend (Docker container)
- `OPENAI_API_KEY` - Required for AI use case generation

### Frontend (build-time only)
- `VITE_API_BASE_URL` - Set to `https://winwaiv.ai/api` when building

## File Checklist

Ensure these files are on your server:

- [ ] `main.py`
- [ ] `requirements.txt`
- [ ] `Dockerfile`
- [ ] `config.json` (with valid TEMPLATE_ID and LOG_ID)
- [ ] `token.json` (Google OAuth credentials)
- [ ] `.env` (with OPENAI_API_KEY)
- [ ] `wizard-wizard/` directory with all frontend files

## Troubleshooting

### Issue: Frontend shows blank page
**Solution**: Check browser console for errors. Ensure `base: '/usecasefinder/'` is set in vite.config.ts

### Issue: API calls fail with CORS errors
**Solution**: Verify winwaiv.ai is in the CORS allow_origins list in main.py

### Issue: 404 on API endpoints
**Solution**: Check nginx configuration. The `/api` prefix should be stripped when proxying to backend

### Issue: Cannot connect to backend
**Solution**: 
- Verify backend container is running: `docker ps | grep backend`
- Check backend logs: `docker logs usecase-backend-prod`
- Test direct access: `curl http://localhost:8000/ping`

### Issue: SSL certificate errors
**Solution**: 
- Ensure SSL certificates are valid: `sudo certbot certificates`
- Renew if needed: `sudo certbot renew`

## Updating the Application

To deploy updates:

```bash
# 1. Pull latest changes
git pull origin main

# 2. Rebuild containers
docker build -t usecase-backend:prod .
docker build --build-arg VITE_API_BASE_URL=https://winwaiv.ai/api \
  -t usecase-frontend:prod ./wizard-wizard

# 3. Restart containers
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d

# 4. Check logs
docker-compose -f docker-compose.prod.yml logs -f
```

## Monitoring

Monitor your application:

```bash
# View all logs
docker-compose -f docker-compose.prod.yml logs -f

# View backend logs only
docker logs -f usecase-backend-prod

# View frontend logs only
docker logs -f usecase-frontend-prod

# Check container status
docker-compose -f docker-compose.prod.yml ps
```

## Security Notes

1. ✅ Never commit `token.json` or `.env` to version control
2. ✅ Use HTTPS only in production (configured above)
3. ✅ Containers only exposed to localhost (127.0.0.1)
4. ✅ Reverse proxy handles SSL termination
5. ⚠️ Set proper file permissions: `chmod 600 token.json .env`
6. ⚠️ Keep your OAuth tokens secure and backed up
7. ⚠️ Regularly update Docker images for security patches

## Backup Important Files

Create regular backups of:

```bash
# Backup script example
tar -czf usecase-backup-$(date +%Y%m%d).tar.gz \
  token.json \
  config.json \
  .env

# Store backup securely (not in public repository)
```

## Next Steps After Deployment

1. Test all functionality thoroughly
2. Set up monitoring/alerting (optional)
3. Configure log rotation
4. Set up automated backups
5. Document any custom configurations
6. Train users on the new URL: https://winwaiv.ai/usecasefinder
