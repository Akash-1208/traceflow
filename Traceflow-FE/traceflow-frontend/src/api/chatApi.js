import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080/api'
})

export async function sendChatMessage({ sessionId, message, conversationHistory = [] }) {
  const response = await api.post('/chat', {
    sessionId,
    message,
    conversationHistory
  })
  return response.data
}
