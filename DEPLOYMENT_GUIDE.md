# Deployment Guide - IT Support Chatbot

Complete deployment instructions for various platforms and scenarios.

---

## 🎯 Choose Your Deployment Method

1. **Local Network** - For internal company use only
2. **Cloud Platform** - For internet-accessible deployment
3. **Docker** - For containerized deployment
4. **Enterprise** - For large-scale production

---

## 1️⃣ Local Network Deployment (Easiest)

**Best for:** Small teams, internal IT department, testing

### Setup

```bash
# On your server/computer
cd it-support-chatbot
npm install
npm start
```

### Access

**From the same computer:**
- `http://localhost:3000`

**From other computers on the network:**

1. Find your IP address:
```bash
# Windows
ipconfig

# Mac/Linux
ifconfig
# Look for inet address (e.g., 192.168.1.100)
```

2. Share with team:
```
http://192.168.1.100:3000
```

### Keep It Running 24/7

**Windows:**
```bash
npm install -g pm2
pm2 start server.js --name it-support
pm2 startup  # Set to auto-start on reboot
pm2 save
```

**Mac/Linux:**
```bash
npm install -g pm2
pm2 start server.js --name it-support
pm2 startup
pm2 save
```

### Pros & Cons

✅ Free
✅ Fast setup
✅ Full control
❌ Only accessible on local network
❌ Requires computer to be on
❌ No SSL/HTTPS

---

## 2️⃣ Cloud Platform Deployment

### Option A: Vercel (Recommended for Easy Deploy)

**Best for:** Quick deployment, automatic scaling

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Prepare for Deployment**

Create `vercel.json`:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    },
    {
      "src": "public/**",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "server.js"
    },
    {
      "src": "/(.*)",
      "dest": "public/$1"
    }
  ]
}
```

3. **Deploy**
```bash
cd it-support-chatbot
vercel
```

4. **Add Environment Variables**
```bash
vercel env add ANTHROPIC_API_KEY
vercel env add SENDGRID_API_KEY
vercel env add SENDGRID_FROM_EMAIL
vercel env add ESCALATION_EMAIL
```

5. **Access**
You'll get a URL like: `https://it-support-chatbot.vercel.app`

**Pros:**
✅ Free tier available
✅ Automatic HTTPS
✅ Global CDN
✅ Auto-scaling
✅ Easy updates (just run `vercel` again)

**Cons:**
❌ Serverless limitations (no persistent in-memory storage)
❌ Need to add database for production

---

### Option B: Heroku

**Best for:** Traditional apps, good free tier

1. **Install Heroku CLI**
```bash
# Download from https://devcenter.heroku.com/articles/heroku-cli
```

2. **Prepare App**

Create `Procfile`:
```
web: node server.js
```

3. **Deploy**
```bash
cd it-support-chatbot
heroku login
heroku create your-it-support-bot
git init
git add .
git commit -m "Initial deployment"
git push heroku main
```

4. **Set Environment Variables**
```bash
heroku config:set ANTHROPIC_API_KEY=your_key
heroku config:set SENDGRID_API_KEY=your_key
heroku config:set SENDGRID_FROM_EMAIL=support@yourcompany.com
heroku config:set ESCALATION_EMAIL=second-line@yourcompany.com
```

5. **Access**
```bash
heroku open
```

**Pros:**
✅ Easy deployment
✅ Free tier available
✅ Add-ons ecosystem
✅ Good documentation

**Cons:**
❌ Free tier sleeps after 30 min inactivity
❌ Paid plans can be expensive

---

### Option C: DigitalOcean / AWS / Azure (VPS)

**Best for:** Full control, production environments

#### On DigitalOcean Droplet:

1. **Create Droplet**
- Ubuntu 22.04
- $6/month plan (1GB RAM)
- Choose datacenter near you

2. **SSH into Server**
```bash
ssh root@your_server_ip
```

3. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs
npm install -g pm2
```

4. **Upload Application**
```bash
# On your local machine
scp -r it-support-chatbot root@your_server_ip:/var/www/
```

5. **Setup Application**
```bash
# On the server
cd /var/www/it-support-chatbot
npm install

# Create .env file
nano .env
# Add your environment variables
```

6. **Start with PM2**
```bash
pm2 start server.js --name it-support
pm2 startup systemd
pm2 save
```

7. **Setup Nginx (Reverse Proxy)**
```bash
apt-get install nginx

# Create nginx config
nano /etc/nginx/sites-available/it-support
```

Add this config:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:
```bash
ln -s /etc/nginx/sites-available/it-support /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

8. **Setup SSL (HTTPS)**
```bash
apt-get install certbot python3-certbot-nginx
certbot --nginx -d your-domain.com
```

**Pros:**
✅ Full control
✅ Can scale resources
✅ Persistent storage
✅ Custom domain + SSL

**Cons:**
❌ More complex setup
❌ You manage security/updates
❌ Monthly cost

---

## 3️⃣ Docker Deployment

**Best for:** Containerized environments, Kubernetes

1. **Create Dockerfile**

Already included in your project, but here it is:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

2. **Build Image**
```bash
cd it-support-chatbot
docker build -t it-support-chatbot .
```

3. **Run Container**
```bash
docker run -d \
  --name it-support \
  -p 3000:3000 \
  -e ANTHROPIC_API_KEY=your_key \
  -e SENDGRID_API_KEY=your_key \
  -e SENDGRID_FROM_EMAIL=support@company.com \
  -e ESCALATION_EMAIL=support@company.com \
  it-support-chatbot
```

4. **Or Use Docker Compose**

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  it-support:
    build: .
    ports:
      - "3000:3000"
    environment:
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - SENDGRID_API_KEY=${SENDGRID_API_KEY}
      - SENDGRID_FROM_EMAIL=${SENDGRID_FROM_EMAIL}
      - ESCALATION_EMAIL=${ESCALATION_EMAIL}
    restart: unless-stopped
    volumes:
      - ./skill.md:/app/skill.md
```

Run:
```bash
docker-compose up -d
```

**Pros:**
✅ Consistent environment
✅ Easy to scale
✅ Portable

**Cons:**
❌ Requires Docker knowledge
❌ Additional complexity

---

## 4️⃣ Enterprise Deployment

**Best for:** Large organizations, high availability

### Architecture

```
                                    Load Balancer
                                          |
                    ----------------------------------------
                    |                    |                 |
              App Server 1         App Server 2      App Server 3
                    |                    |                 |
                    ----------------------------------------
                                          |
                                      Database
                                   (PostgreSQL)
```

### Components Needed

1. **Load Balancer** (AWS ALB, nginx)
2. **Multiple App Servers** (Auto-scaling)
3. **Database** (PostgreSQL for conversations)
4. **Redis** (Session management, caching)
5. **S3/Storage** (File uploads)
6. **CloudWatch/Monitoring**

### Database Integration

Update `server.js` to use PostgreSQL instead of in-memory storage:

```javascript
// Install: npm install pg
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Replace conversations Map with database queries
async function saveConversation(conversation) {
  await pool.query(
    'INSERT INTO conversations (id, ticket_number, messages, status) VALUES ($1, $2, $3, $4)',
    [conversation.id, conversation.ticketNumber, JSON.stringify(conversation.messages), conversation.status]
  );
}
```

---

## 📊 Deployment Comparison

| Feature | Local | Vercel | Heroku | VPS | Docker | Enterprise |
|---------|-------|--------|--------|-----|--------|------------|
| **Cost** | Free | Free tier | Free tier | $6+/mo | Varies | $$$$ |
| **Setup Time** | 5 min | 10 min | 15 min | 30 min | 20 min | Days |
| **Scaling** | No | Auto | Manual | Manual | Easy | Auto |
| **SSL/HTTPS** | No | Yes | Yes | Manual | Manual | Yes |
| **Uptime** | Low | High | Medium | High | High | Very High |
| **Custom Domain** | No | Yes | Yes | Yes | Yes | Yes |
| **Best For** | Testing | Small teams | Startups | Growing | DevOps | Enterprise |

---

## 🔧 Post-Deployment Checklist

After deploying, verify:

- [ ] Application is accessible via URL
- [ ] Ticket generation works
- [ ] Chat functionality works
- [ ] Escalation modal appears when needed
- [ ] Emails are sent (if SendGrid configured)
- [ ] SSL certificate is valid (production)
- [ ] Environment variables are set
- [ ] Error monitoring is setup
- [ ] Backups are configured (production)

---

## 🔄 Continuous Deployment

### Using GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to Vercel
        run: |
          npm install -g vercel
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

Now every push to `main` auto-deploys!

---

## 🆘 Troubleshooting Deployment

**"Application not accessible"**
- Check firewall rules
- Verify port is open
- Check DNS settings

**"Environment variables not working"**
- Restart after setting variables
- Check variable names match exactly
- Verify no typos in `.env`

**"High memory usage"**
- Implement database instead of in-memory storage
- Add Redis for session management
- Configure connection pooling

---

## 📈 Monitoring & Maintenance

**Setup monitoring:**
- Application logs
- Error tracking (Sentry)
- Uptime monitoring (UptimeRobot)
- Performance monitoring (New Relic)

**Regular maintenance:**
- Update dependencies monthly
- Review and rotate API keys
- Backup database regularly
- Monitor usage and costs

---

**Choose the deployment method that fits your needs, and you'll have your IT support chatbot live in no time!** 🚀
