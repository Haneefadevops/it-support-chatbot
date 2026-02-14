// Global state
let conversationId = null;
let ticketNumber = null;
let isWaitingForResponse = false;

// DOM elements
const welcomeScreen = document.getElementById('welcomeScreen');
const messagesArea = document.getElementById('messagesArea');
const inputArea = document.getElementById('inputArea');
const messages = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const startChatBtn = document.getElementById('startChatBtn');
const ticketInfo = document.getElementById('ticketInfo');
const ticketNumberEl = document.getElementById('ticketNumber');
const ticketStatusEl = document.getElementById('ticketStatus');
const escalationModal = document.getElementById('escalationModal');
const escalationForm = document.getElementById('escalationForm');
const closeModal = document.getElementById('closeModal');

// API base URL
const API_BASE = window.location.origin;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    startChatBtn.addEventListener('click', startNewConversation);
    sendButton.addEventListener('click', sendMessage);
    messageInput.addEventListener('keydown', handleKeyPress);
    messageInput.addEventListener('input', autoResize);
    closeModal.addEventListener('click', () => escalationModal.classList.remove('active'));
    escalationForm.addEventListener('submit', handleEscalation);
    
    // Click outside modal to close
    escalationModal.addEventListener('click', (e) => {
        if (e.target === escalationModal) {
            escalationModal.classList.remove('active');
        }
    });

    checkServerHealth();
});

// Check server health
async function checkServerHealth() {
    try {
        const response = await fetch(`${API_BASE}/api/health`);
        const data = await response.json();
        console.log('Server health:', data);
    } catch (error) {
        console.error('Server health check failed:', error);
        showError('Unable to connect to server. Please check if the server is running.');
    }
}

// Start new conversation
async function startNewConversation() {
    try {
        const response = await fetch(`${API_BASE}/api/conversation/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) throw new Error('Failed to start conversation');

        const data = await response.json();
        conversationId = data.conversationId;
        ticketNumber = data.ticketNumber;

        // Update UI
        welcomeScreen.style.display = 'none';
        messagesArea.style.display = 'block';
        inputArea.style.display = 'block';
        ticketInfo.style.display = 'flex';
        ticketNumberEl.textContent = ticketNumber;

        // Add welcome message from assistant
        addMessage('assistant', `🎫 Ticket Number: ${ticketNumber}

Your ticket has been created. I'm here to help!

Please describe the issue you're experiencing, and I'll do my best to assist you.`);

        // Focus on input
        messageInput.focus();

    } catch (error) {
        console.error('Error starting conversation:', error);
        showError('Failed to start conversation. Please try again.');
    }
}

// Send message
async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message || isWaitingForResponse) return;

    // Add user message to UI
    addMessage('user', message);
    messageInput.value = '';
    autoResize();

    // Disable input while waiting
    isWaitingForResponse = true;
    sendButton.disabled = true;
    messageInput.disabled = true;

    // Show typing indicator
    const typingId = addTypingIndicator();

    try {
        const response = await fetch(`${API_BASE}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                conversationId,
                message
            })
        });

        if (!response.ok) throw new Error('Failed to send message');

        const data = await response.json();

        // Remove typing indicator
        removeTypingIndicator(typingId);

        // Add assistant response
        addMessage('assistant', data.message);

        // Update ticket status if changed
        if (data.status && data.status !== 'OPEN') {
            updateTicketStatus(data.status);
        }

        // Check if escalation is needed
        if (data.message.toLowerCase().includes('escalat') && 
            data.message.toLowerCase().includes('contact')) {
            // Show escalation modal after a brief delay
            setTimeout(() => {
                escalationModal.classList.add('active');
            }, 1000);
        }

    } catch (error) {
        console.error('Error sending message:', error);
        removeTypingIndicator(typingId);
        showError('Failed to send message. Please try again.');
    } finally {
        isWaitingForResponse = false;
        sendButton.disabled = false;
        messageInput.disabled = false;
        messageInput.focus();
    }
}

// Handle escalation form submission
async function handleEscalation(e) {
    e.preventDefault();

    const userInfo = {
        name: document.getElementById('userName').value,
        username: document.getElementById('userUsername').value,
        contactNumber: document.getElementById('userContact').value,
        email: document.getElementById('userEmail').value
    };

    try {
        // Send escalation info along with next message
        const response = await fetch(`${API_BASE}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                conversationId,
                message: `I'd like to escalate this issue. Here is my contact information:
Name: ${userInfo.name}
Username: ${userInfo.username}
Contact: ${userInfo.contactNumber}
Email: ${userInfo.email}`,
                userInfo
            })
        });

        if (!response.ok) throw new Error('Failed to escalate');

        const data = await response.json();

        // Close modal
        escalationModal.classList.remove('active');
        escalationForm.reset();

        // Add confirmation message
        addMessage('assistant', data.message);

        // Update status
        updateTicketStatus('ESCALATED');

    } catch (error) {
        console.error('Error escalating:', error);
        showError('Failed to escalate. Please try again.');
    }
}

// Add message to chat
function addMessage(role, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? '👤' : '🤖';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = content;

    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = new Date().toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });

    contentDiv.appendChild(time);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    messages.appendChild(messageDiv);

    // Scroll to bottom
    scrollToBottom();
}

// Add typing indicator
function addTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message assistant';
    typingDiv.id = 'typing-indicator';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = '🤖';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';

    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'typing-indicator';
    typingIndicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';

    contentDiv.appendChild(typingIndicator);
    typingDiv.appendChild(avatar);
    typingDiv.appendChild(contentDiv);
    messages.appendChild(typingDiv);

    scrollToBottom();
    return 'typing-indicator';
}

// Remove typing indicator
function removeTypingIndicator(id) {
    const typingEl = document.getElementById(id);
    if (typingEl) {
        typingEl.remove();
    }
}

// Update ticket status
function updateTicketStatus(status) {
    const statusBadge = ticketStatusEl.querySelector('.status-badge');
    statusBadge.textContent = status;
    statusBadge.className = `status-badge status-${status.toLowerCase()}`;
}

// Handle key press
function handleKeyPress(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
}

// Auto-resize textarea
function autoResize() {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';
}

// Scroll to bottom
function scrollToBottom() {
    messagesArea.scrollTop = messagesArea.scrollHeight;
}

// Show error message
function showError(message) {
    addMessage('assistant', `⚠️ Error: ${message}`);
}

// Format message content (basic markdown-like formatting)
function formatMessage(content) {
    // Bold
    content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Italic
    content = content.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // Code
    content = content.replace(/`(.*?)`/g, '<code>$1</code>');
    // Line breaks
    content = content.replace(/\n/g, '<br>');
    return content;
}
