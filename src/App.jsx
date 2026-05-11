import { useState } from 'react'
import './App.css'

function App() {
  const [inputValue, setInputValue] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sessionID, setSessionID] = useState(null)

  const createId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`

  const getOrCreateSessionID = () => {
    if (messages.length === 0) {
      const newSessionID = `session-${Math.random().toString(36).substring(2, 11)}`
      setSessionID(newSessionID)
      return newSessionID
    }
    return sessionID
  }

  const parseResponseBody = async (response) => {
    const contentType = response.headers.get('content-type') || ''

    try {
      if (contentType.includes('application/json')) {
        return await response.json()
      }

      const textResponse = await response.text()
      return textResponse ? { answer: textResponse } : null
    } catch {
      return null
    }
  }

  const buildErrorMessage = (response, responseBody) => {
    if (response.status === 429) {
      const retryAfter = response.headers.get('retry-after')
      return retryAfter
        ? `The webhook is rate limited right now. Please wait ${retryAfter} seconds and try again.`
        : 'The webhook is rate limited right now. Please wait a moment and try again.'
    }

    if (response.status === 408) {
      return 'The request timed out. Please try again.'
    }

    const responseMessage =
      responseBody && typeof responseBody === 'object'
        ? responseBody.error ?? responseBody.message ?? responseBody.details
        : responseBody

    if (responseMessage) {
      return `Request failed with status ${response.status}: ${responseMessage}`
    }

    return `Request failed with status ${response.status}`
  }

  const normalizeSuccessPayload = (responseBody) => {
    if (responseBody && typeof responseBody === 'object') {
      return responseBody
    }

    if (typeof responseBody === 'string' && responseBody.trim()) {
      return { answer: responseBody }
    }

    return null
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmedValue = inputValue.trim()

    if (!trimmedValue) {
      setError('Please enter a message before asking.')
      return
    }

    if (loading) {
      return
    }

    const userMessage = {
      id: createId(),
      role: 'user',
      content: trimmedValue,
    }

    const currentSessionID = getOrCreateSessionID()

    setLoading(true)
    setError('')
    setMessages((currentMessages) => [...currentMessages, userMessage])
    setInputValue('')

    try {
      const response = await fetch(
        'https://n8n-61kl.onrender.com/webhook-test/simple-chatbot',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ message: trimmedValue, sessionID: currentSessionID }),
        },
      )

      const responseBody = await parseResponseBody(response)

      if (!response.ok) {
        throw new Error(buildErrorMessage(response, responseBody))
      }

      if (
        responseBody &&
        typeof responseBody === 'object' &&
        !Array.isArray(responseBody) &&
        (responseBody.error || responseBody.message === 'error')
      ) {
        throw new Error(
          responseBody.error || responseBody.message || 'The workflow returned an error response.',
        )
      }

      const normalizedResponse = normalizeSuccessPayload(responseBody)
      const assistantText =
        normalizedResponse && typeof normalizedResponse === 'object'
          ? normalizedResponse.output ?? normalizedResponse.answer ?? JSON.stringify(normalizedResponse, null, 2)
          : 'No response returned.'

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: createId(),
          role: 'assistant',
          content: assistantText,
          raw: normalizedResponse,
        },
      ])
    } catch (submitError) {
      const message =
        submitError.message || 'Something went wrong while asking the webhook.'

      setError(message)
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: createId(),
          role: 'assistant',
          content: message,
          isError: true,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="app-shell">
      <section className="chat-page">
        <header className="chat-header">
          <h1>AI chatbot using n8n</h1>
        </header>

        <div className="chat-panel">
          <div className="message-list" aria-live="polite" aria-relevant="additions text">
            {messages.length === 0 ? (
              <div className="empty-state">
                <div className="assistant-bubble message-bubble assistant">
                  Start a conversation by asking your first question.
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className={`message-row ${message.role}`}>
                  <div className={`message-bubble ${message.role} ${message.isError ? 'error' : ''}`}>
                    <p>{message.content}</p>
                  </div>
                </div>
              ))
            )}

            {loading ? (
              <div className="message-row assistant">
                <div className="message-bubble assistant loading-bubble">
                  <p>Thinking</p>
                </div>
              </div>
            ) : null}
          </div>

          <form className="composer" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="chat-input">
              Message
            </label>
            <textarea
              id="chat-input"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  handleSubmit(event)
                }
              }}
              placeholder="Ask anything..."
              rows="1"
            />

            <button type="submit" className="ask-button" disabled={loading}>
              {loading ? 'Asking...' : 'Ask'}
            </button>
          </form>

          {error ? <p className="status error">{error}</p> : null}
        </div>
      </section>
    </main>
  )
}

export default App
