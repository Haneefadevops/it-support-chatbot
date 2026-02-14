# IT Support Chatbot - Full Stack Application

A professional IT support chatbot powered by Claude AI, designed to handle first-line technical support and escalate complex issues to human agents.

## 🌟 Features

- **Automatic Ticket Generation** - Unique ticket numbers for every support session
- **AI-Powered Support** - Handles network, OS, and Microsoft Office issues
- **Smart Escalation** - Collects user info and emails second-line support
- **Modern UI** - Clean, responsive chat interface
- **SendGrid Integration** - Automated email notifications
- **Real-time Chat** - Instant responses with typing indicators
- **Session Management** - Maintains conversation context

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Anthropic API Key** - [Get one here](https://console.anthropic.com/)
- **SendGrid API Key** (optional, for escalations) - [Get one here](https://sendgrid.com/)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd it-support-chatbot
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
ANTHROPIC_API_KEY=sk-ant-your-key-here
SENDGRID_API_KEY=SG.your-key-here
SENDGRID_FROM_EMAIL=support@yourcompany.com
ESCALATION_EMAIL=second-line-support@yourcompany.com
PORT=3000
```

### 3. Start the Server

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

### 4. Open the Application

Visit [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
it-support-chatbot/
├── public/
│   ├── index.html      # Main HTML interface
│   ├── styles.css      # CSS styling
│   └── app.js          # Frontend JavaScript
├── server.js           # Express backend server
├── skill.md            # IT Support agent instructions
├── package.json        # Dependencies
├── .env.example        # Environment template
├── .env                # Your configuration (not in git)
└── README.md           # This file
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key | Yes |
| `SENDGRID_API_KEY` | SendGrid API key for emails | No* |
| `SENDGRID_FROM_EMAIL` | Email sender address | No* |
| `ESCALATION_EMAIL` | Second-line support email | No* |
| `PORT` | Server port (default: 3000) | No |

*Required for escalation email functionality

### Getting API Keys

**Anthropic API Key:**
1. Go to [console.anthropic.com](https://console.anthropic.com/)
2. Sign up or log in
3. Navigate to API Keys
4. Create a new key
5. Copy and paste into `.env`

**SendGrid API Key:**
1. Go to [sendgrid.com](https://sendgrid.com/)
2. Sign up for free account
3. Navigate to Settings > API Keys
4. Create a new key with "Mail Send" permission
5. Copy and paste into `.env`

## 💻 Usage

### Starting a Support Session

1. Click "Start New Support Session"
2. A ticket number will be automatically generated
3. Describe your IT issue
4. Follow the assistant's troubleshooting steps

### Escalation Process

If the issue can't be resolved:

1. The assistant will detect this and suggest escalation
2. A modal will appear asking for your contact information
3. Fill in: Name, Username, Contact Number, Email
4. Submit the form
5. Second-line support will be notified via email

### Supported Issues

✅ **Network Issues**
- WiFi connectivity
- Internet problems
- VPN connections
- Network printers

✅ **OS Issues**
- Windows/macOS/Linux problems
- Performance issues
- Update problems
- Display/audio issues

✅ **Microsoft Office**
- Word, Excel, PowerPoint
- Outlook email issues
- Teams connectivity
- OneDrive sync

✅ **Other IT Issues**
- Printer problems
- Browser issues
- Basic security questions
- File recovery

## 🌐 Deployment

### Option 1: Local Network

Run on your local network for internal use:

```bash
# Find your local IP
ipconfig  # Windows
ifconfig  # Mac/Linux

# Start server
npm start

# Access from other devices on same network
http://YOUR_LOCAL_IP:3000
```

### Option 2: Cloud Deployment (Recommended)

Deploy to a cloud platform:

**Vercel (Easy):**
1. Install Vercel CLI: `npm install -g vercel`
2. Run: `vercel`
3. Follow prompts
4. Add environment variables in Vercel dashboard

**Heroku:**
1. Create `Procfile`: `web: node server.js`
2. Push to Heroku
3. Set environment variables

**AWS/DigitalOcean:**
1. Set up a VPS
2. Install Node.js
3. Clone repository
4. Set up environment variables
5. Use PM2 for process management
6. Configure reverse proxy (nginx)

### Option 3: Docker Deployment

Create `Dockerfile`:

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t it-support-chatbot .
docker run -p 3000:3000 --env-file .env it-support-chatbot
```

## 🔒 Security Considerations

**Important Security Notes:**

1. **Never commit `.env` file** - It contains sensitive API keys
2. **Use environment variables** - Don't hardcode API keys
3. **HTTPS in production** - Use SSL/TLS certificates
4. **Rate limiting** - Implement to prevent abuse
5. **Input validation** - Already included in forms
6. **CORS policy** - Configure for production domain

### Production Security Checklist

- [ ] Enable HTTPS
- [ ] Set up rate limiting
- [ ] Configure CORS for your domain only
- [ ] Use secure session management
- [ ] Implement authentication if needed
- [ ] Regular security audits
- [ ] Keep dependencies updated

## 🎨 Customization

### Branding

Edit `public/index.html` and `public/styles.css`:

```css
/* Change primary color */
:root {
    --primary-color: #YOUR_COLOR;
}
```

### Skill Behavior

Edit `skill.md` to customize:
- Support scope
- Troubleshooting steps
- Response tone
- Escalation criteria

### UI Customization

Modify `public/styles.css`:
- Colors and themes
- Layout and spacing
- Fonts and typography
- Animations

## 📊 Monitoring

### Server Logs

The server logs all important events:

```bash
npm start
# Shows: API calls, errors, escalations
```

### Health Check

Check server status:

```bash
curl http://localhost:3000/api/health
```

## 🐛 Troubleshooting

### Common Issues

**"Cannot connect to server"**
- Check if server is running
- Verify port 3000 is not in use
- Check firewall settings

**"API Error"**
- Verify `ANTHROPIC_API_KEY` is correct
- Check API key has sufficient credits
- Ensure key has proper permissions

**"Email not sending"**
- Verify `SENDGRID_API_KEY` is correct
- Check SendGrid sender verification
- Review SendGrid API quota

**"Module not found"**
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📈 Scaling

For high-traffic scenarios:

1. **Database Integration**
   - Replace in-memory storage
   - Use MongoDB/PostgreSQL
   - Store conversation history

2. **Load Balancing**
   - Use nginx or AWS ELB
   - Run multiple instances
   - Session persistence

3. **Caching**
   - Implement Redis
   - Cache common responses
   - Reduce API calls

4. **Message Queue**
   - Use RabbitMQ/SQS
   - Handle email async
   - Better scalability

## 🤝 Support & Maintenance

### Updating the Skill

Edit `skill.md` and restart the server:

```bash
# Edit the file
nano skill.md

# Restart
npm start
```

### Adding Features

The codebase is modular. Common additions:

- **Authentication**: Add user login
- **Ticket System**: Integrate with Jira/ServiceNow
- **Analytics**: Track metrics and performance
- **Multi-language**: i18n support
- **Voice Input**: Speech-to-text integration

## 📝 License

MIT License - feel free to use and modify for your needs.

## 🙋 Getting Help

If you need assistance:

1. Check this README
2. Review error logs in console
3. Check API documentation:
   - [Anthropic Docs](https://docs.anthropic.com/)
   - [SendGrid Docs](https://docs.sendgrid.com/)

## 🎯 Next Steps

After deployment, consider:

1. ✅ Set up monitoring and logging
2. ✅ Implement user feedback system
3. ✅ Create knowledge base integration
4. ✅ Add multi-channel support (Slack, Teams)
5. ✅ Build analytics dashboard
6. ✅ Implement conversation archives
7. ✅ Add file upload capabilities
8. ✅ Create admin panel for ticket management

---

**Built with ❤️ using Claude AI**

For questions or contributions, please open an issue or submit a pull request.
