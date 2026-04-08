<template>
  <div class="dashboard">
    <header class="header">
      <div class="header-content">
        <h1 class="logo">🎂 生日提醒</h1>
        <div class="user-section">
          <span class="username">{{ userStore.user?.username }}</span>
          <el-dropdown @command="handleCommand" trigger="click">
            <el-button text class="menu-btn">
              <el-icon><MoreFilled /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><Setting /></el-icon>
                  设置
                </el-dropdown-item>
                <el-dropdown-item command="logout" divided>
                  <el-icon><SwitchButton /></el-icon>
                  退出
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </header>

    <main class="main">
      <div class="page-header">
        <div class="stats-row">
          <div class="stat-item">
            <span class="stat-value">{{ birthdays.length }}</span>
            <span class="stat-label">总计</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ todayCount }}</span>
            <span class="stat-label">今日</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ upcomingCount }}</span>
            <span class="stat-label">本月</span>
          </div>
        </div>
      </div>

      <div class="toolbar">
        <el-input
          v-model="search"
          placeholder="搜索姓名..."
          clearable
          class="search-input"
          :prefix-icon="Search"
        />

        <el-select v-model="relationFilter" placeholder="关系" clearable class="filter-select">
          <el-option label="全部" value="" />
          <el-option label="家人" value="家人" />
          <el-option label="朋友" value="朋友" />
          <el-option label="同事" value="同事" />
          <el-option label="其他" value="其他" />
        </el-select>

        <el-button type="primary" @click="openDialog()" class="add-btn">
          <el-icon><Plus /></el-icon>
          添加生日
        </el-button>
      </div>

      <div v-loading="loading" class="content-area">
        <div v-if="filteredBirthdays.length === 0 && !loading" class="empty-state">
          <div class="empty-icon">🎂</div>
          <p class="empty-text">还没有生日记录</p>
          <p class="empty-hint">点击上方"添加生日"开始记录</p>
        </div>

        <div v-else class="birthday-list">
          <div
            v-for="item in filteredBirthdays"
            :key="item.id"
            class="birthday-card"
          >
            <div class="card-left">
              <div class="avatar">{{ item.name.charAt(0) }}</div>
              <div class="card-info">
                <div class="card-name">{{ item.name }}</div>
                <div class="card-meta">
                  <span class="relation-tag" :class="item.relation">{{ item.relation }}</span>
                  <span v-if="item.lunar" class="lunar-tag">农历</span>
                </div>
              </div>
            </div>
            <div class="card-right">
              <div class="card-date">{{ item.date }}</div>
              <div class="card-actions">
                <el-button text size="small" @click="openDialog(item)">
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button text size="small" type="danger" @click="handleDelete(item.id)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑生日' : '添加生日'" width="480px" class="custom-dialog">
      <el-form :model="form" :rules="rules" ref="formRef" label-position="top" class="birthday-form">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" size="large" />
        </el-form-item>

        <el-form-item label="出生日期" prop="date">
          <el-date-picker
            v-model="dateValue"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            size="large"
            class="date-picker"
          />
        </el-form-item>

        <el-form-item label="农历生日">
          <el-switch v-model="form.lunar" />
        </el-form-item>

        <el-form-item label="关系">
          <el-radio-group v-model="form.relation" class="relation-group">
            <el-radio-button value="家人">家人</el-radio-button>
            <el-radio-button value="朋友">朋友</el-radio-button>
            <el-radio-button value="同事">同事</el-radio-button>
            <el-radio-button value="其他">其他</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="备注（选填）">
          <el-input v-model="form.notes" type="textarea" :rows="2" placeholder="添加备注..." />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false" class="cancel-btn">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting" class="submit-btn">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, Delete, Edit, MoreFilled, Setting, SwitchButton } from '@element-plus/icons-vue'
import { useUserStore } from '../store/user'
import { birthdayApi } from '../api/birthday'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const submitting = ref(false)
const birthdays = ref([])
const search = ref('')
const relationFilter = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref(null)
const formRef = ref()
const dateValue = ref('')

const form = reactive({
  name: '',
  date: '',
  year: null,
  lunar: false,
  relation: '其他',
  notes: ''
})

const validateDate = (rule, value, callback) => {
  if (!dateValue.value) {
    callback(new Error('请选择日期'))
  } else {
    callback()
  }
}

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  date: [{ validator: validateDate, trigger: 'change' }]
}

const filteredBirthdays = computed(() => {
  let result = birthdays.value
  if (search.value) {
    result = result.filter(b => b.name.includes(search.value))
  }
  if (relationFilter.value) {
    result = result.filter(b => b.relation === relationFilter.value)
  }
  return result
})

const todayCount = computed(() => {
  const today = new Date()
  const monthDay = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  return birthdays.value.filter(b => b.date.slice(5) === monthDay).length
})

const upcomingCount = computed(() => {
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  return birthdays.value.filter(b => {
    const month = parseInt(b.date.slice(5, 7))
    return month === currentMonth
  }).length
})

async function fetchBirthdays() {
  loading.value = true
  try {
    birthdays.value = await birthdayApi.getAll()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    loading.value = false
  }
}

function openDialog(row = null) {
  isEdit.value = !!row
  editId.value = row?.id || null

  if (row) {
    form.name = row.name
    form.date = row.date
    dateValue.value = row.date
    form.year = row.year
    form.lunar = row.lunar
    form.relation = row.relation
    form.notes = row.notes
  } else {
    form.name = ''
    form.date = ''
    dateValue.value = ''
    form.year = null
    form.lunar = false
    form.relation = '其他'
    form.notes = ''
  }

  dialogVisible.value = true
}

async function handleSubmit() {
  try {
    await formRef.value.validate()
    form.date = dateValue.value
    submitting.value = true

    if (isEdit.value) {
      await birthdayApi.update(editId.value, form)
      ElMessage.success('更新成功')
    } else {
      await birthdayApi.create(form)
      ElMessage.success('添加成功')
    }

    dialogVisible.value = false
    fetchBirthdays()
  } catch (error) {
    if (error.message) {
      ElMessage.error(error.message)
    }
  } finally {
    submitting.value = false
  }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确定要删除吗？', '提示', { type: 'warning' })
    await birthdayApi.delete(id)
    ElMessage.success('删除成功')
    fetchBirthdays()
  } catch (error) {
    if (error !== 'cancel' && error.message) {
      ElMessage.error(error.message)
    }
  }
}

function handleCommand(command) {
  if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'logout') {
    userStore.logout()
    router.push('/login')
  }
}

onMounted(fetchBirthdays)
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background: #fafbfc;
}

.header {
  position: sticky;
  top: 0;
  background: #fff;
  border-bottom: 1px solid #eee;
  z-index: 100;
}

.header-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a1a;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.username {
  font-size: 14px;
  color: #666;
}

.main {
  max-width: 800px;
  margin: 0 auto;
  padding: 32px 24px;
}

.page-header {
  margin-bottom: 32px;
}

.stats-row {
  display: flex;
  gap: 24px;
  justify-content: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 32px;
  background: #fff;
  border-radius: 16px;
  min-width: 100px;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #1a1a1a;
  line-height: 1;
}

.stat-label {
  font-size: 13px;
  color: #999;
  margin-top: 8px;
}

.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  align-items: center;
}

.search-input {
  flex: 1;
  max-width: 260px;
}

.search-input :deep(.el-input__wrapper) {
  height: 42px;
  border-radius: 21px;
  box-shadow: none;
  border: 1px solid #eee;
}

.search-input :deep(.el-input__wrapper:hover),
.search-input :deep(.el-input__wrapper.is-focus) {
  border-color: #ddd;
}

.filter-select {
  width: 110px;
}

.filter-select :deep(.el-input__wrapper) {
  height: 42px !important;
  border-radius: 21px;
  box-shadow: none;
  border: 1px solid #eee;
}

.add-btn {
  height: 42px;
  padding: 0 24px;
  border-radius: 21px;
  background: linear-gradient(135deg, #3b82f6, #60a5fa);
  border: none;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.add-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.content-area {
  min-height: 400px;
}

.empty-state {
  text-align: center;
  padding: 100px 20px;
  background: #fff;
  border-radius: 16px;
}

.empty-icon {
  font-size: 56px;
  margin-bottom: 20px;
}

.empty-text {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 14px;
  color: #999;
}

.birthday-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.birthday-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fff;
  border-radius: 12px;
  transition: all 0.2s;
}

.birthday-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.card-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #60a5fa);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
}

.card-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-name {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.relation-tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  background: #f5f5f5;
  color: #666;
}

.relation-tag.家人 {
  background: #fef2f2;
  color: #dc2626;
}

.relation-tag.朋友 {
  background: #f0fdf4;
  color: #16a34a;
}

.relation-tag.同事 {
  background: #fefce8;
  color: #ca8a04;
}

.lunar-tag {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
  background: #f3e8ff;
  color: #9333ea;
}

.card-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.card-date {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.card-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.birthday-card:hover .card-actions {
  opacity: 1;
}

.custom-dialog :deep(.el-dialog) {
  border-radius: 20px;
}

.custom-dialog :deep(.el-dialog__header) {
  padding: 24px 28px 16px;
}

.custom-dialog :deep(.el-dialog__title) {
  font-size: 18px;
  font-weight: 600;
}

.custom-dialog :deep(.el-dialog__body) {
  padding: 8px 28px 24px;
}

.birthday-form :deep(.el-form-item__label) {
  font-weight: 500;
  color: #333;
  padding-bottom: 6px;
}

.birthday-form :deep(.el-input__wrapper) {
  border-radius: 10px;
}

.date-picker {
  width: 100%;
}

.relation-group {
  display: flex;
  gap: 8px;
}

.relation-group :deep(.el-radio-button__inner) {
  border-radius: 8px;
  border: 1px solid #eee;
  box-shadow: none;
}

.relation-group :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  background: #3b82f6;
  border-color: #3b82f6;
}

.cancel-btn {
  border-radius: 10px;
  padding: 10px 20px;
}

.submit-btn {
  border-radius: 10px;
  padding: 10px 24px;
  background: linear-gradient(135deg, #3b82f6, #60a5fa);
  border: none;
}

@media (max-width: 640px) {
  .stats-row {
    gap: 12px;
  }

  .stat-item {
    padding: 16px 20px;
    min-width: 80px;
  }

  .stat-value {
    font-size: 24px;
  }

  .toolbar {
    flex-wrap: wrap;
  }

  .search-input {
    flex: 1 1 100%;
    max-width: none;
    order: 1;
  }

  .filter-select {
    flex: 1;
    order: 2;
  }

  .add-btn {
    flex: 1;
    order: 3;
  }

  .birthday-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .card-right {
    width: 100%;
    justify-content: space-between;
  }

  .card-actions {
    opacity: 1;
  }
}
</style>
