# Skill Update Workflow

## Step-by-Step Process for Updating Your IT Support Skill

### 1️⃣ Test Changes First (Development)

Before updating production, test your changes:

**Option A: Test with Claude directly**
```bash
# Edit the skill in Claude's skills directory
nano /mnt/skills/user/it-support-agent/SKILL.md

# Start a new conversation with Claude
# Ask: "My WiFi isn't working" (or any test scenario)
# Claude will use the updated skill
```

**Option B: Test in local development**
```bash
cd it-support-chatbot
cp skill.md skill.md.backup  # Backup current version
nano skill.md                 # Make your changes
npm run dev                   # Run in development mode
# Test in browser at localhost:3000
```

### 2️⃣ Common Skill Updates

#### Adding New Issue Categories

Add to the "Troubleshooting Scope" section:

```markdown
### ✅ Cloud Services Issues (NEW)
- AWS connectivity problems
- Azure portal access
- Google Cloud authentication
- Cloud storage sync issues
```

#### Adding New Troubleshooting Steps

Expand specific sections:

```markdown
### Network Troubleshooting - Advanced

For VPN issues:
1. Check VPN client is updated
2. Verify firewall settings
3. Test with different VPN protocol
4. Check system time/date sync
```

#### Changing Escalation Criteria

Modify when to escalate:

```markdown
### ⚠️ When to Escalate to Second Line

Escalate if:
- Issue requires admin/root access
- Hardware replacement needed
- Security incident (HIGH PRIORITY)
- Database/server issues
- Custom application errors
- Multiple failed troubleshooting attempts (3+)
```

#### Adding Priority Levels

```markdown
### Priority Classification

- **CRITICAL**: System down, data loss, security breach
- **HIGH**: Major functionality broken, multiple users affected
- **NORMAL**: Single user issue, workarounds available
- **LOW**: Enhancement request, minor inconvenience
```

### 3️⃣ Version Control (Recommended)

Keep track of your changes:

```bash
# In your chatbot directory
cd it-support-chatbot

# Initialize git (first time only)
git init
git add .
git commit -m "Initial version of IT support chatbot"

# After making changes
git add skill.md
git commit -m "Added cloud services support and priority levels"

# View history
git log --oneline

# Revert to previous version if needed
git checkout HEAD~1 skill.md
```

### 4️⃣ Deploy Updated Skill

**Local/Development Server:**
```bash
# Simply restart
npm start
# Or if using nodemon in dev mode, it auto-restarts
```

**Production Server:**

**Option 1: Manual Update**
```bash
# SSH into your server
ssh user@your-server.com

# Navigate to application
cd /var/www/it-support-chatbot

# Pull changes (if using git)
git pull origin main

# Or manually copy new skill.md
# Then restart the application
pm2 restart it-support-chatbot
```

**Option 2: CI/CD Pipeline (Advanced)**
- Push to GitHub
- GitHub Actions automatically deploys
- Server pulls and restarts

### 5️⃣ Testing Checklist

After updating, test these scenarios:

- [ ] Basic network issue (WiFi not working)
- [ ] Microsoft Office issue (Outlook not sending)
- [ ] Escalation flow (collect user info)
- [ ] New features you added
- [ ] Ticket number generation still works
- [ ] Email notifications work (if SendGrid enabled)

### 6️⃣ Rollback Plan

If something breaks:

```bash
# Restore from backup
cp skill.md.backup skill.md
npm start

# Or using git
git checkout HEAD~1 skill.md
npm start
```

### 7️⃣ Documentation

Keep a changelog:

```markdown
# CHANGELOG.md

## Version 1.2.0 - 2026-02-14
### Added
- Cloud services troubleshooting
- Priority level classification
- Advanced VPN troubleshooting steps

### Changed
- Escalation criteria now requires 3 failed attempts
- Updated email template with priority field

### Fixed
- Typo in network troubleshooting section
```

---

## Example: Adding Database Support

Let's say you want to add database issue support:

1. **Edit skill.md**:
```markdown
### ✅ Basic Database Issues (NEW)
- Connection timeouts
- Login failures
- Slow query performance (basic)
- Database client connection issues
```

2. **Add troubleshooting steps**:
```markdown
### Database Connection Issues

Common steps:
1. Verify database service is running
2. Check connection string format
3. Test network connectivity to database server
4. Verify credentials haven't expired
5. Check firewall rules for database port
```

3. **Update escalation criteria**:
```markdown
Escalate database issues if:
- Requires DBA access
- Data corruption suspected
- Performance tuning needed
- Backup/restore operations
```

4. **Test and deploy**:
```bash
# Test locally
npm run dev

# Commit changes
git add skill.md
git commit -m "Added database troubleshooting support"

# Deploy
npm start  # or push to production
```

---

## Hot Reload (Advanced)

For instant updates without restart:

```javascript
// Add to server.js
const chokidar = require('chokidar');

const watcher = chokidar.watch('./skill.md');
watcher.on('change', () => {
  console.log('Skill file updated, reloading...');
  systemPrompt = fs.readFileSync('./skill.md', 'utf8');
});
```

This watches for changes and reloads the skill automatically!
