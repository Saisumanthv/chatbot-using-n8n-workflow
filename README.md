# AI Chatbot using n8n Workflow

A modern, dark-themed chat interface that integrates with n8n workflows to provide AI-powered responses. Built with React and Vite for a fast, responsive user experience.

## Features

- 🤖 **AI-Powered Responses** - Integrates with n8n webhooks for intelligent AI responses
- 🎨 **Dark Theme UI** - Sleek, modern dark interface inspired by ChatGPT and Gemini
- 💬 **Chat Interface** - Clean chat bubble design with message threading
- 🔄 **Session Management** - Automatic session ID generation and persistence
- ⚡ **Error Handling** - Graceful handling of rate limiting, timeouts, and errors
- ⌨️ **Keyboard Shortcuts** - Enter to submit, Shift+Enter for new lines
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices
- 🚀 **Fast Performance** - Built with Vite for instant HMR and optimized builds

## Tech Stack

- **React 19** - UI framework
- **Vite 8** - Build tool and dev server
- **CSS3** - Dark theme with gradients and animations
- **Fetch API** - HTTP client for webhook communication

## Installation

### Prerequisites
- Node.js 16+ and npm

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd chatbot-using-n8n-workflow
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173/`

## Build & Deploy

Build for production:
```bash
npm run build
```

The optimized build will be in the `dist/` folder.

## Usage

1. **Start a conversation** - Type your question in the input field
2. **Submit** - Press Enter or click the Ask button
3. **New lines** - Use Shift+Enter to add line breaks in your message
4. **View responses** - AI responses appear in the chat bubble format below your message
5. **Session persistence** - A unique session ID is automatically generated and maintained during the conversation

## API Integration

This chatbot connects to an n8n webhook endpoint:
- **Webhook URL**: `https://n8n-61kl.onrender.com/webhook-test/simple-chatbot`
- **Payload**: `{ message: string, sessionID: string }`
- **Response**: JSON with `output` field containing the AI response

### Error Handling

The app handles various error scenarios:
- **Rate Limiting (429)** - Displays retry-after message
- **Timeout (408)** - Prompts user to try again
- **Network Errors** - Shows "Failed to fetch" message with suggestions

## Development

### Available Scripts

- `npm run dev` - Start development server with HMR
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build locally

### Project Structure

```
src/
├── App.jsx          # Main chatbot component
├── App.css          # Chat UI styling
├── main.jsx         # React entry point
└── index.css        # Global styles and theme
```

## Keyboard Shortcuts

- **Enter** - Submit your message
- **Shift + Enter** - Add a new line in the message
- **Mouse scroll** - Scroll through chat history (no visible scrollbar)

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

MIT
