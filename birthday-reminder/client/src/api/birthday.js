import api from './index'

export const birthdayApi = {
  getAll(params = {}) {
    return api.get('/birthdays', { params })
  },

  getById(id) {
    return api.get(`/birthdays/${id}`)
  },

  create(data) {
    return api.post('/birthdays', data)
  },

  update(id, data) {
    return api.put(`/birthdays/${id}`, data)
  },

  delete(id) {
    return api.delete(`/birthdays/${id}`)
  }
}
