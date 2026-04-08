<template>
  <el-config-provider :locale="zhCn">
    <router-view />
  </el-config-provider>
</template>

<script setup>
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --color-bg: #ffffff;
  --color-bg-secondary: #fafafa;
  --color-text: #1a1a1a;
  --color-text-secondary: #6b7280;
  --color-text-light: #9ca3af;
  --color-primary: #3b82f6;
  --color-primary-hover: #2563eb;
  --color-border: #e5e7eb;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.06);
  --transition: all 0.2s ease;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Inter', sans-serif;
  background-color: var(--color-bg);
  color: var(--color-text);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Element Plus 覆盖样式 */
.el-button--primary {
  --el-button-bg-color: var(--color-primary);
  --el-button-border-color: var(--color-primary);
  --el-button-hover-bg-color: var(--color-primary-hover);
  --el-button-hover-border-color: var(--color-primary-hover);
  --el-button-border-radius: var(--radius-lg);
  --el-button-padding-horizontal: 24px;
  font-weight: 500;
}

.el-input__wrapper {
  border-radius: var(--radius-md);
  box-shadow: none !important;
  border: 1px solid var(--color-border);
  transition: var(--transition);
}

.el-input__wrapper:hover {
  border-color: var(--color-text-light);
}

.el-input__wrapper.is-focus {
  border-color: var(--color-primary);
}

.el-select .el-input__wrapper {
  border-radius: var(--radius-md);
}

.el-dialog {
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.el-dialog__header {
  padding: 24px 32px 0;
}

.el-dialog__body {
  padding: 24px 32px 32px;
}

.el-message-box {
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.el-tag {
  border-radius: var(--radius-sm);
}

.el-table {
  --el-table-border-color: transparent;
  --el-table-header-bg-color: var(--color-bg-secondary);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.el-table th.el-table__cell {
  font-weight: 500;
  color: var(--color-text-secondary);
}

.el-pagination {
  --el-pagination-button-bg-color: transparent;
  --el-pagination-hover-color: var(--color-primary);
}

/* 通用过渡 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
