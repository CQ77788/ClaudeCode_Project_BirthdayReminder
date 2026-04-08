<template>
  <div class="profile-page">
    <header class="header">
      <div class="header-content">
        <router-link to="/" class="back-link">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </router-link>
        <h1 class="title">设置</h1>
      </div>
    </header>

    <main class="main">
      <div class="section">
        <h2 class="section-title">账号信息</h2>
        <div class="info-card">
          <div class="info-row">
            <span class="info-label">用户名</span>
            <span class="info-value">{{ userStore.user?.username }}</span>
          </div>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title">企业微信推送</h2>
        <p class="section-desc">配置企业微信机器人，接收生日提醒通知</p>

        <div class="form-card">
          <el-form :model="form" ref="formRef" label-position="top" class="webhook-form">
            <el-form-item label="Webhook 地址">
              <el-input
                v-model="form.webhook"
                type="textarea"
                :rows="3"
                placeholder="https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxx"
                size="large"
              />
            </el-form-item>
          </el-form>

          <div class="form-actions">
            <el-button @click="handleTest" :loading="testing" class="test-btn">
              测试推送
            </el-button>
            <el-button type="primary" @click="handleSave" :loading="saving" class="save-btn">
              保存
            </el-button>
          </div>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title">帮助指南</h2>
        <div class="help-card">
          <h4 class="help-title">如何获取企业微信机器人？</h4>
          <ol class="help-list">
            <li>在企业微信群聊中，点击右上角「···」</li>
            <li>选择「群机器人」→「添加机器人」</li>
            <li>为机器人命名（如"生日提醒"）</li>
            <li>复制机器人 Webhook 地址</li>
            <li>将地址粘贴到上方输入框并保存</li>
          </ol>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useUserStore } from '../store/user'
import { authApi } from '../api/auth'
import { webhookApi } from '../api/webhook'

const userStore = useUserStore()
const formRef = ref()
const saving = ref(false)
const testing = ref(false)

const form = reactive({
  webhook: ''
})

onMounted(async () => {
  try {
    const profile = await authApi.getProfile()
    form.webhook = profile.wechatWebhook || ''
  } catch (error) {
    ElMessage.error(error.message)
  }
})

async function handleSave() {
  try {
    saving.value = true
    await authApi.updateWebhook(form.webhook)
    await userStore.fetchProfile()
    ElMessage.success('保存成功')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    saving.value = false
  }
}

async function handleTest() {
  if (!form.webhook) {
    ElMessage.warning('请先输入 Webhook 地址')
    return
  }

  try {
    testing.value = true
    await webhookApi.test()
    ElMessage.success('测试消息已发送，请查看企业微信')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    testing.value = false
  }
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: var(--color-bg);
}

.header {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 640px;
  margin: 0 auto;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-link {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s;
}

.back-link:hover {
  color: var(--color-text);
}

.title {
  font-size: 20px;
  font-weight: 700;
  color: var(--color-text);
}

.main {
  max-width: 640px;
  margin: 0 auto;
  padding: 40px 24px;
}

.section {
  margin-bottom: 48px;
}

.section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 16px;
}

.section-desc {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin-bottom: 16px;
}

.info-card {
  background: var(--color-bg-secondary);
  border-radius: var(--radius-lg);
  padding: 20px 24px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 15px;
  color: var(--color-text-secondary);
}

.info-value {
  font-size: 15px;
  font-weight: 500;
  color: var(--color-text);
}

.form-card {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 24px;
}

.webhook-form :deep(.el-form-item__label) {
  font-weight: 500;
  color: var(--color-text);
}

.webhook-form :deep(.el-textarea__inner) {
  border-radius: var(--radius-md);
  resize: none;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.test-btn {
  border-radius: var(--radius-lg);
  padding: 12px 20px;
}

.save-btn {
  border-radius: var(--radius-lg);
  padding: 12px 24px;
  background: linear-gradient(135deg, var(--color-primary) 0%, #60a5fa 100%);
  border: none;
}

.help-card {
  background: var(--color-bg-secondary);
  border-radius: var(--radius-lg);
  padding: 24px;
}

.help-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 16px;
}

.help-list {
  margin: 0;
  padding-left: 20px;
  color: var(--color-text-secondary);
  font-size: 14px;
  line-height: 2;
}
</style>
