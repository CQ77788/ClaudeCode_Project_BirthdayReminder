import api from './index'

export const webhookApi = {
  test() {
    return api.post('/webhook/test')
  }
}
