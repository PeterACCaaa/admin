<template>
  <div class="reset-pwd-container">
    <el-form
      ref="formRef"
      :model="password"
      :rules="rules"
      label-position="top"
      class="pwd-form"
    >
      <div class="form-header">
        <h4 class="form-title">{{ t('profile.password.oldPassword') }}</h4>
        <p class="form-desc">为保障账号安全，建议定期更换密码。密码长度 4-16 位。</p>
      </div>

      <div class="field-group">
        <label class="field-label">{{ t('profile.password.oldPassword') }}</label>
        <el-form-item prop="oldPassword">
          <el-input
            v-model="password.oldPassword"
            :type="showOld ? 'text' : 'password'"
            :placeholder="t('profile.password.oldPwdMsg')"
          >
            <template #suffix>
              <el-icon class="pwd-eye" @click="showOld = !showOld">
                <View v-if="showOld" /><Hide v-else />
              </el-icon>
            </template>
          </el-input>
        </el-form-item>
      </div>

      <div class="section-divider">
        <span class="divider-text">设置新密码</span>
      </div>

      <div class="field-group">
        <label class="field-label">{{ t('profile.password.newPassword') }}</label>
        <el-form-item prop="newPassword">
          <el-input
            v-model="password.newPassword"
            :type="showNew ? 'text' : 'password'"
            :placeholder="t('profile.password.newPwdMsg')"
          >
            <template #suffix>
              <el-icon class="pwd-eye" @click="showNew = !showNew">
                <View v-if="showNew" /><Hide v-else />
              </el-icon>
            </template>
          </el-input>
        </el-form-item>
      </div>

      <div class="field-group">
        <label class="field-label">{{ t('profile.password.confirmPassword') }}</label>
        <el-form-item prop="confirmPassword">
          <el-input
            v-model="password.confirmPassword"
            :type="showConfirm ? 'text' : 'password'"
            :placeholder="t('profile.password.cfPwdMsg')"
          >
            <template #suffix>
              <el-icon class="pwd-eye" @click="showConfirm = !showConfirm">
                <View v-if="showConfirm" /><Hide v-else />
              </el-icon>
            </template>
          </el-input>
        </el-form-item>
      </div>

      <div class="form-actions">
        <el-button type="primary" class="save-btn" :loading="loading" @click="submit(formRef)">
          确认修改
        </el-button>
        <el-button class="reset-btn" @click="reset(formRef)">{{ t('common.reset') }}</el-button>
      </div>
    </el-form>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { View, Hide } from '@element-plus/icons-vue'
import { updateUserPassword } from '@/api/system/user/profile'

defineOptions({ name: 'ResetPwd' })

const { t } = useI18n()
const message = useMessage()
const formRef = ref<FormInstance>()
const loading = ref(false)

const showOld = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)

const password = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const equalToPassword = (_rule, value, callback) => {
  if (password.newPassword !== value) {
    callback(new Error(t('profile.password.diffPwd')))
  } else {
    callback()
  }
}

const rules = reactive<FormRules>({
  oldPassword: [
    { required: true, message: t('profile.password.oldPwdMsg'), trigger: 'blur' },
    { min: 4, max: 16, message: t('profile.password.pwdRules'), trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: t('profile.password.newPwdMsg'), trigger: 'blur' },
    { min: 4, max: 16, message: t('profile.password.pwdRules'), trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: t('profile.password.cfPwdMsg'), trigger: 'blur' },
    { required: true, validator: equalToPassword, trigger: 'blur' }
  ]
})

const submit = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await updateUserPassword(password.oldPassword, password.newPassword)
        message.success(t('common.updateSuccess'))
      } finally {
        loading.value = false
      }
    }
  })
}

const reset = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.resetFields()
}
</script>

<style lang="scss" scoped>
.reset-pwd-container {
  max-width: 100%;
}

.pwd-form {
  .form-header {
    margin-bottom: 28px;

    .form-title {
      font-size: 16px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 6px;
      padding-left: 12px;
      border-left: 4px solid #00B955;
      line-height: 1;
    }

    .form-desc {
      font-size: 13px;
      color: #9CA3AF;
      padding-left: 16px;
      margin: 0;
    }
  }

  .field-group {
    margin-bottom: 20px;

    .field-label {
      display: block;
      font-size: 14px;
      font-weight: 600;
      color: #334155;
      margin-bottom: 8px;
    }
  }

  .section-divider {
    display: flex;
    align-items: center;
    margin: 24px 0;

    &::before,
    &::after {
      content: '';
      flex: 1;
      height: 1px;
      background: #E5E7EB;
    }

    .divider-text {
      padding: 0 16px;
      font-size: 12px;
      color: #9CA3AF;
      white-space: nowrap;
    }
  }

  .pwd-eye {
    cursor: pointer;
    color: #9CA3AF;
    transition: color 0.2s ease;

    &:hover {
      color: #00B955;
    }
  }

  :deep(.el-form-item) {
    margin-bottom: 0;
  }

  :deep(.el-form-item__label) {
    display: none;
  }

  :deep(.el-form-item__error) {
    padding-top: 4px;
  }

  :deep(.el-input__wrapper) {
    box-shadow: 0 0 0 1px #E5E7EB inset;
    padding: 8px 12px;
    border-radius: 8px;
    transition: box-shadow 0.2s ease;
    background: #fff;

    &:hover {
      box-shadow: 0 0 0 1px #9CA3AF inset;
    }

    &.is-focus {
      box-shadow: 0 0 0 2px rgba(0, 185, 85, 0.15) inset, 0 0 0 1px #00B955 inset;
    }
  }

  :deep(.el-input) {
    --el-input-height: 40px;
  }

  .form-actions {
    margin-top: 32px;
    display: flex;
    gap: 12px;

    button {
      height: 42px;
      padding: 0 28px;
      font-weight: 600;
      border-radius: 8px;
      font-size: 14px;
    }

    .save-btn {
      background: #00B955;
      border: none;
      box-shadow: 0 4px 12px rgba(0, 185, 85, 0.2);

      &:hover {
        background: #00A34B;
        transform: translateY(-1px);
        box-shadow: 0 6px 16px rgba(0, 185, 85, 0.3);
      }
    }

    .reset-btn {
      background: #fff;
      border: 1px solid #E5E7EB;
      color: #374151;

      &:hover {
        border-color: #D1D5DB;
        color: #111827;
        background: #F9FAFB;
      }
    }
  }
}
</style>
