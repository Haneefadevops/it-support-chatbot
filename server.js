const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const sgMail = require('@sendgrid/mail');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

// Load the IT Support skill
const skillPath = path.join(__dirname, 'skill.md');
let systemPrompt = '';

try {
  systemPrompt = fs.readFileSync(skillPath, 'utf8');
  console.log('✅ IT Support skill loaded successfully');
} catch (error) {
  console.error('❌ Error loading skill file:', error.message);
  systemPrompt = 'You are a helpful IT support assistant.';
}

// Store conversation history (in production, use a database)
const conversations = new Map();

// Generate ticket number
function generateTicketNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `IT-${year}${month}${day}-${random}`;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    anthropic_configured: !!process.env.ANTHROPIC_API_KEY,
    sendgrid_configured: !!process.env.SENDGRID_API_KEY
  });
});

// Start new conversation
app.post('/api/conversation/start', (req, res) => {
  const conversationId = Date.now().toString();
  const ticketNumber = generateTicketNumber();
  
  conversations.set(conversationId, {
    id: conversationId,
    ticketNumber,
    messages: [],
    createdAt: new Date().toISOString(),
    status: 'OPEN'
  });

  res.json({ 
    conversationId, 
    ticketNumber,
    message: 'Conversation started'
  });
});

// Send message
app.post('/api/chat', async (req, res) => {
  try {
    const { conversationId, message, userInfo } = req.body;

    if (!conversationId || !message) {
      return res.status(400).json({ error: 'conversationId and message are required' });
    }

    // Get or create conversation
    let conversation = conversations.get(conversationId);
    if (!conversation) {
      const ticketNumber = generateTicketNumber();
      conversation = {
        id: conversationId,
        ticketNumber,
        messages: [],
        createdAt: new Date().toISOString(),
        status: 'OPEN'
      };
      conversations.set(conversationId, conversation);
    }

    // Add user message to history
    conversation.messages.push({
      role: 'user',
      content: message
    });

    // Prepare messages for Claude
    const messages = [...conversation.messages];

    // Add ticket number context if this is the first message
    let systemPromptWithContext = systemPrompt;
    if (conversation.messages.length === 1) {
      systemPromptWithContext += `\n\n## Current Session\nTicket Number: ${conversation.ticketNumber}\nGenerated at: ${conversation.createdAt}`;
    }

    // If user info is provided, add it to context (for escalations)
    if (userInfo) {
      conversation.userInfo = userInfo;
      systemPromptWithContext += `\n\n## User Information\nName: ${userInfo.name}\nUsername: ${userInfo.username}\nContact: ${userInfo.contactNumber}\nEmail: ${userInfo.email}`;
    }

    // Call Claude API
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      system: systemPromptWithContext,
      messages: messages
    });

    const assistantMessage = response.content[0].text;

    // Add assistant response to history
    conversation.messages.push({
      role: 'assistant',
      content: assistantMessage
    });

    // Check if escalation is mentioned
    const isEscalation = assistantMessage.toLowerCase().includes('escalat');
    if (isEscalation && conversation.userInfo) {
      conversation.status = 'ESCALATED';
      
      // Send escalation email if SendGrid is configured
      if (process.env.SENDGRID_API_KEY) {
        await sendEscalationEmail(conversation);
      }
    }

    // Update conversation
    conversations.set(conversationId, conversation);

    res.json({
      message: assistantMessage,
      conversationId,
      ticketNumber: conversation.ticketNumber,
      status: conversation.status
    });

  } catch (error) {
    console.error('Error in chat endpoint:', error);
    res.status(500).json({ 
      error: 'An error occurred while processing your request',
      details: error.message 
    });
  }
});

// Get conversation history
app.get('/api/conversation/:conversationId', (req, res) => {
  const { conversationId } = req.params;
  const conversation = conversations.get(conversationId);

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found' });
  }

  res.json(conversation);
});

// Send escalation email
async function sendEscalationEmail(conversation) {
  try {
    const userInfo = conversation.userInfo;
    const ticketNumber = conversation.ticketNumber;
    
    // Extract issue description from conversation
    const issueDescription = conversation.messages
      .filter(m => m.role === 'user')
      .map(m => m.content)
      .join('\n');

    const troubleshootingSteps = conversation.messages
      .filter(m => m.role === 'assistant')
      .slice(0, -1) // Exclude the escalation message
      .map((m, i) => `Step ${i + 1}: ${m.content.substring(0, 200)}...`)
      .join('\n');

    const emailContent = `
ESCALATION REQUIRED

Ticket Number: ${ticketNumber}
Created: ${conversation.createdAt}
Escalated: ${new Date().toISOString()}

USER INFORMATION:
- Name: ${userInfo.name}
- Username: ${userInfo.username}
- Contact Number: ${userInfo.contactNumber}
- Email: ${userInfo.email}

ISSUE DESCRIPTION:
${issueDescription}

TROUBLESHOOTING ATTEMPTED:
${troubleshootingSteps}

REASON FOR ESCALATION:
Issue could not be resolved through basic troubleshooting steps.

PRIORITY: Normal

Please contact the user within 24 hours.
    `;

    const msg = {
      to: process.env.ESCALATION_EMAIL,
      from: process.env.SENDGRID_FROM_EMAIL,
      subject: `[ESCALATION] Ticket ${ticketNumber} - IT Support Required`,
      text: emailContent,
      html: emailContent.replace(/\n/g, '<br>')
    };

    await sgMail.send(msg);
    console.log(`✅ Escalation email sent for ticket ${ticketNumber}`);
    
  } catch (error) {
    console.error('❌ Error sending escalation email:', error.message);
  }
}

// Endpoint to submit user info for escalation
app.post('/api/escalate', async (req, res) => {
  try {
    const { conversationId, userInfo } = req.body;

    if (!conversationId || !userInfo) {
      return res.status(400).json({ error: 'conversationId and userInfo are required' });
    }

    const conversation = conversations.get(conversationId);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Store user info
    conversation.userInfo = userInfo;
    conversation.status = 'ESCALATED';
    conversations.set(conversationId, conversation);

    // Send escalation email
    if (process.env.SENDGRID_API_KEY) {
      await sendEscalationEmail(conversation);
    }

    res.json({ 
      success: true, 
      message: 'Escalation submitted successfully',
      ticketNumber: conversation.ticketNumber
    });

  } catch (error) {
    console.error('Error in escalate endpoint:', error);
    res.status(500).json({ 
      error: 'An error occurred while escalating',
      details: error.message 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║                                                        ║
║     🤖 IT Support Chatbot Server                      ║
║                                                        ║
║     Server running on: http://localhost:${PORT}       ║
║     Environment: ${process.env.NODE_ENV || 'development'}                      ║
║                                                        ║
║     API Endpoints:                                     ║
║     - POST /api/conversation/start                     ║
║     - POST /api/chat                                   ║
║     - POST /api/escalate                               ║
║     - GET  /api/health                                 ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
  `);
});
