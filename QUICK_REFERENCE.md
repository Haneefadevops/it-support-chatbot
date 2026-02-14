# Quick Reference - IT Support Chatbot

## 🚀 Quick Start Commands

### First Time Setup
```bash
cd it-support-chatbot
npm install
cp .env.example .env
# Edit .env with your API keys
npm start
```

### Daily Operations

**Start Server:**
```bash
npm start
```

**Development Mode (auto-restart):**
```bash
npm run dev
```

**Update Skill:**
```bash
nano skill.md
# Make changes, save
# Restart server
npm start
```

---

## 🔄 Skill Update Process

### Quick Update (No Testing)
```bash
# 1. Edit skill
nano skill.md

# 2. Restart
npm start
```

### Proper Update (With Testing)
```bash
# 1. Backup current version
cp skill.md skill.md.backup

# 2. Edit skill
nano skill.md

# 3. Test locally
npm run dev
# Open http://localhost:3000 and test

# 4. If good, commit (optional)
git add skill.md
git commit -m "Added new feature X"

# 5. Deploy
npm start
```

### Rollback if Broken
```bash
cp skill.md.backup skill.md
npm start
```

---

## 🌐 Deployment Quick Commands

### Local Network
```bash
npm install -g pm2
pm2 start server.js --name it-support
pm2 save
pm2 startup
```

### Vercel (Cloud)
```bash
npm install -g vercel
vercel
# Follow prompts
```

### Docker
```bash
docker build -t it-support-chatbot .
docker run -d -p 3000:3000 --env-file .env it-support-chatbot
```

### VPS (Ubuntu)
```bash
# On server
cd /var/www/it-support-chatbot
git pull
npm install
pm2 restart it-support
```

---

## 🛠️ Common Maintenance Tasks

### View Logs
```bash
# If using PM2
pm2 logs it-support

# If using npm start
# Logs appear in terminal
```

### Restart Application
```bash
# PM2
pm2 restart it-support

# Without PM2
# Stop with Ctrl+C, then:
npm start
```

### Update Dependencies
```bash
npm update
npm audit fix
npm start
```

### Check Application Status
```bash
# Local
curl http://localhost:3000/api/health

# Production
curl https://your-domain.com/api/health
```

---

## 🔑 Environment Variables Reference

Required in `.env` file:

```env
# Required
ANTHROPIC_API_KEY=sk-ant-xxxxx

# Optional (for escalation emails)
SENDGRID_API_KEY=SG.xxxxx
SENDGRID_FROM_EMAIL=support@company.com
ESCALATION_EMAIL=secondline@company.com

# Optional
PORT=3000
NODE_ENV=production
```

---

## 📝 Skill Modification Examples

### Add New Issue Type
Add to skill.md under "Troubleshooting Scope":
```markdown
### ✅ Database Issues (NEW)
- Connection errors
- Slow queries
- Login failures
```

### Change Escalation Criteria
Modify in skill.md:
```markdown
Escalate if:
- 3+ failed troubleshooting attempts (was 2+)
- Security concern
- Requires admin access
```

### Add Priority Levels
Add anywhere in skill.md:
```markdown
### Priority Classification
- CRITICAL: System down
- HIGH: Major issue
- NORMAL: Regular issue
- LOW: Enhancement
```

---

## 🐛 Troubleshooting Quick Fixes

### Port Already in Use
```bash
# Find process using port 3000
lsof -ti:3000
# Kill it
kill -9 $(lsof -ti:3000)
# Start again
npm start
```

### API Key Not Working
```bash
# Verify .env file exists
cat .env

# Check format (no quotes needed)
ANTHROPIC_API_KEY=sk-ant-xxxxx

# Restart to reload .env
npm start
```

### Module Not Found
```bash
rm -rf node_modules package-lock.json
npm install
npm start
```

### SendGrid Emails Not Sending
```bash
# Verify key in .env
echo $SENDGRID_API_KEY

# Test endpoint
curl -X POST http://localhost:3000/api/escalate \
  -H "Content-Type: application/json" \
  -d '{"conversationId":"test","userInfo":{"name":"Test","username":"test","contactNumber":"123","email":"test@test.com"}}'
```

---

## 📊 Monitoring Commands

### Check Server Status
```bash
# PM2
pm2 status

# System resources
top
htop
```

### View Real-time Logs
```bash
# PM2
pm2 logs it-support --lines 100

# Docker
docker logs -f it-support
```

### Check Memory Usage
```bash
pm2 monit
```

---

## 🔄 Git Workflow (Optional)

### Initial Setup
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/it-support.git
git push -u origin main
```

### Update & Deploy
```bash
# Make changes to skill.md
git add skill.md
git commit -m "Updated skill with new features"
git push

# On server
git pull
pm2 restart it-support
```

### View History
```bash
git log --oneline
git diff skill.md
```

---

## 🎯 Production Checklist

Before going live:

- [ ] Set `NODE_ENV=production` in .env
- [ ] All API keys configured
- [ ] SSL certificate installed
- [ ] Firewall configured
- [ ] PM2 startup enabled
- [ ] Monitoring setup
- [ ] Backups configured
- [ ] Test all features
- [ ] Document custom changes

---

## 📞 Support Resources

**Documentation:**
- README.md - Full setup guide
- DEPLOYMENT_GUIDE.md - All deployment options
- SKILL_UPDATE_GUIDE.md - How to update skills

**External:**
- Anthropic Docs: https://docs.anthropic.com/
- SendGrid Docs: https://docs.sendgrid.com/
- Node.js Docs: https://nodejs.org/docs/

**Quick Links:**
- Get Anthropic API Key: https://console.anthropic.com/
- Get SendGrid API Key: https://sendgrid.com/
- Report Issues: Create GitHub issue

---

**💡 Pro Tip:** Keep this file handy for quick reference during updates and maintenance!
