# Deployment Guide - Rust Server Manager Frontend

## 📦 Pre-deployment Checklist

- [ ] Environment variables configured (.env.local)
- [ ] Backend API is running and accessible
- [ ] All tests pass (`npm run lint` and `npm run type-check`)
- [ ] Build completes without errors (`npm run build`)
- [ ] No console errors in development mode

## 🌐 Deployment Options

### Option 1: Vercel (Recommended)

Vercel is the official deployment platform for Next.js.

1. **Push code to GitHub**:
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Connect to Vercel**:
   - Go to https://vercel.com
   - Click "New Project"
   - Select your GitHub repository
   - Configure environment variables:
     - `NEXT_PUBLIC_API_URL`: Your backend URL
   - Click "Deploy"

3. **Custom domain**:
   - Go to project settings → Domains
   - Add your custom domain
   - Update DNS records as shown

### Option 2: Docker

1. **Create Dockerfile** in project root:
```dockerfile
FROM node:20-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY package*.json ./
EXPOSE 3000
ENV NODE_ENV=production
CMD ["npm", "start"]
```

2. **Build and run**:
```bash
docker build -t rust-manager-frontend:latest .
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://your-backend:8000 \
  rust-manager-frontend:latest
```

3. **Push to registry** (Docker Hub, ECR, etc.):
```bash
docker tag rust-manager-frontend:latest your-registry/rust-manager-frontend:latest
docker push your-registry/rust-manager-frontend:latest
```

### Option 3: Traditional Server (Ubuntu/Debian)

1. **Install dependencies**:
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs npm
```

2. **Clone and build**:
```bash
git clone your-repo /opt/rust-manager-frontend
cd /opt/rust-manager-frontend
npm install
NEXT_PUBLIC_API_URL=http://backend:8000 npm run build
```

3. **Set up systemd service** (`/etc/systemd/system/rust-manager-frontend.service`):
```ini
[Unit]
Description=Rust Manager Frontend
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/rust-manager-frontend
ExecStart=/usr/bin/npm start
Restart=on-failure
RestartSec=10
Environment="NODE_ENV=production"
Environment="NEXT_PUBLIC_API_URL=http://backend:8000"

[Install]
WantedBy=multi-user.target
```

4. **Enable and start**:
```bash
sudo systemctl daemon-reload
sudo systemctl enable rust-manager-frontend
sudo systemctl start rust-manager-frontend
```

5. **Monitor logs**:
```bash
sudo journalctl -u rust-manager-frontend -f
```

### Option 4: AWS (ECS + CloudFront)

1. **Build Docker image**:
```bash
docker build -t rust-manager-frontend:latest .
docker tag rust-manager-frontend:latest 123456789.dkr.ecr.us-east-1.amazonaws.com/rust-manager-frontend:latest
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/rust-manager-frontend:latest
```

2. **Create ECS Task Definition**:
```json
{
  "family": "rust-manager-frontend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "containerDefinitions": [
    {
      "name": "frontend",
      "image": "123456789.dkr.ecr.us-east-1.amazonaws.com/rust-manager-frontend:latest",
      "essential": true,
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NEXT_PUBLIC_API_URL",
          "value": "https://api.yourdomain.com"
        },
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/rust-manager-frontend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

3. **Create ECS Service** in your cluster with ALB

4. **Set up CloudFront** for CDN caching

### Option 5: Kubernetes

1. **Create Dockerfile** (same as Option 2)

2. **Create deployment.yaml**:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: rust-manager-frontend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: rust-manager-frontend
  template:
    metadata:
      labels:
        app: rust-manager-frontend
    spec:
      containers:
      - name: frontend
        image: your-registry/rust-manager-frontend:latest
        ports:
        - containerPort: 3000
        env:
        - name: NEXT_PUBLIC_API_URL
          value: "http://rust-manager-backend:8000"
        - name: NODE_ENV
          value: "production"
        resources:
          requests:
            memory: "256Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: rust-manager-frontend
spec:
  type: LoadBalancer
  selector:
    app: rust-manager-frontend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: rust-manager-frontend
spec:
  rules:
  - host: yourdomain.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: rust-manager-frontend
            port:
              number: 80
```

3. **Deploy**:
```bash
kubectl apply -f deployment.yaml
```

## 🔧 Environment Variables

### Production Environment

Create `.env.production.local` or set via deployment platform:

```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_APP_NAME=Rust Server Manager
NEXT_PUBLIC_VERSION=2.0.0
```

## 🚀 Performance Optimization

1. **Enable compression** (Nginx/Apache):
```nginx
gzip on;
gzip_types text/plain text/css text/javascript application/json application/javascript;
gzip_min_length 1000;
```

2. **Cache static assets** (30 days):
```nginx
expires 30d;
add_header Cache-Control "public, immutable";
```

3. **Use CDN** for static files (CloudFront, Cloudflare, etc.)

4. **Enable HTTP/2** on server

5. **Minimize bundle size**:
```bash
npm install -D @next/bundle-analyzer
```

## 🔐 Security Checklist

- [ ] HTTPS enabled
- [ ] CORS properly configured on backend
- [ ] Environment variables not exposed in bundles
- [ ] CSP headers configured
- [ ] X-Frame-Options set to DENY
- [ ] X-Content-Type-Options set to nosniff
- [ ] Backend API requires authentication
- [ ] Rate limiting enabled on API
- [ ] RCON passwords not stored in frontend

## 📊 Monitoring & Logging

### Vercel Analytics
- Built-in Web Vitals monitoring
- Performance insights
- Error tracking

### Self-hosted Monitoring
```bash
# Enable Next.js analytics
# In next.config.ts:
export default {
  analytics: {
    enabled: true,
  }
}
```

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy Frontend

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run build
      - name: Deploy to Vercel
        run: |
          npm i -g vercel
          vercel deploy --prod \
            --token ${{ secrets.VERCEL_TOKEN }} \
            --env NEXT_PUBLIC_API_URL=${{ secrets.API_URL }}
```

## 🆘 Troubleshooting

### Blank page in production
- Check browser console for errors
- Verify API URL is correct
- Check Network tab for failed requests

### API connection fails
- Verify backend is running
- Check CORS headers on backend
- Ensure API URL is correct for environment

### Slow performance
- Check bundle size: `npm run build` and check `.next/static`
- Monitor API response times
- Use browser DevTools Performance tab

### Memory leaks
- Check for unused event listeners
- Verify intervals are cleared in useEffect cleanup
- Profile with React DevTools

## 📈 Rollback Plan

If deployment goes wrong:

1. **Vercel**: Click "Previous Deployments" → Promote earlier version
2. **Docker**: `docker run -d previous-image-id`
3. **Systemd**: `sudo systemctl restart rust-manager-frontend`
4. **Kubernetes**: `kubectl rollout undo deployment/rust-manager-frontend`

## 📞 Support

For deployment issues:
1. Check logs: `vercel logs` or `docker logs <container>`
2. Verify backend connectivity
3. Review environment variables
4. Check browser console for frontend errors

---

Happy deploying! 🚀
