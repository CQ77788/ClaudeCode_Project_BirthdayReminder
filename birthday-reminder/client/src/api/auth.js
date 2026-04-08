import api from './index'

export const authApi = {
  login(username, password) {
    return api.post('/auth/login', { username, password })
  },

  register(username, password) {
    return api.post('/auth/register', { username, password })
  },

  getProfile() {
    return api.get('/auth/profile')
  },

  updateWebhook(webhook) {
    return api.put('/auth/webhook', { webhook })
  }
}
