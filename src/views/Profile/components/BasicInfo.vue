<template>
  <div class="basic-info-container">
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="rules"
      label-position="top"
      class="premium-form"
      size="large"
    >
      <!-- 账号信息（只读） -->
      <div class="form-section">
        <h4 class="section-title">{{ t('profile.user.username') }}</h4>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">{{ t('profile.user.username') }}</span>
            <div class="value-box">{{ userProfile.username || '-' }}</div>
          </div>
          <div class="info-item">
            <span class="label">{{ t('profile.user.mobile') }}</span>
            <div class="value-box">{{ userProfile.mobile || '-' }}</div>
          </div>
          <div class="info-item">
            <span class="label">{{ t('profile.user.email') }}</span>
            <div class="value-box">{{ userProfile.email || '-' }}</div>
          </div>
          <div class="info-item">
            <span class="label">{{ t('profile.user.dept') }}</span>
            <div class="value-box">{{ userProfile.dept?.name || '-' }}</div>
          </div>
          <div class="info-item">
            <span class="label">{{ t('profile.user.roles') }}</span>
            <div class="value-box">
              <el-tag
                v-for="role in userProfile.roles"
                :key="role.id"
                type="success"
                effect="plain"
                round
                class="role-tag"
              >
                {{ role.name }}
              </el-tag>
              <span v-if="!userProfile.roles?.length">-</span>
            </div>
          </div>
          <div class="info-item">
            <span class="label">{{ t('profile.user.createTime') }}</span>
            <div class="value-box">{{ formatDate(userProfile.createTime) }}</div>
          </div>
        </div>
      </div>

      <!-- 个人资料（可编辑） -->
      <div class="form-section">
        <h4 class="section-title">个人资料</h4>

        <el-row :gutter="24">
          <el-col :span="12" :xs="24">
            <el-form-item :label="t('profile.user.nickname')" prop="nickname">
              <el-input v-model="formModel.nickname" :placeholder="t('profile.rules.nickname')" />
            </el-form-item>
          </el-col>
          <el-col :span="12" :xs="24">
            <el-form-item :label="t('profile.user.sex')" prop="sex">
              <el-radio-group v-model="formModel.sex" class="custom-radio-group">
                <el-radio-button :value="1">{{ t('profile.user.man') }}</el-radio-button>
                <el-radio-button :value="2">{{ t('profile.user.woman') }}</el-radio-button>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="24">
          <el-col :span="12" :xs="24">
            <el-form-item :label="t('profile.user.mobile')" prop="mobile">
              <el-input v-model="formModel.mobile" :placeholder="t('profile.rules.phone')" />
            </el-form-item>
          </el-col>
          <el-col :span="12" :xs="24">
            <el-form-item :label="t('profile.user.email')" prop="email">
              <el-input v-model="formModel.email" :placeholder="t('profile.rules.mail')" />
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <div class="form-actions">
        <el-button type="primary" class="save-btn" :loading="loading" @click="submit">
          {{ t('common.save') }}
        </el-button>
        <el-button class="reset-btn" @click="init">{{ t('common.reset') }}</el-button>
      </div>
    </el-form>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import {
  getUserProfile,
  updateUserProfile,
  UserProfileUpdateReqVO
} from '@/api/system/user/profile'
import { useUserStore } from '@/store/modules/user'
import { formatDate } from '@/utils/formatTime'

defineOptions({ name: 'BasicInfo' })

const { t } = useI18n()
const message = useMessage()
const userStore = useUserStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

const emit = defineEmits<{
  (e: 'success'): void
}>()

const userProfile = ref<any>({})
const formModel = reactive({
  nickname: '',
  sex: 0,
  mobile: '',
  email: ''
})

const rules = reactive<FormRules>({
  nickname: [{ required: true, message: t('profile.rules.nickname'), trigger: 'blur' }],
  email: [
    { required: true, message: t('profile.rules.mail'), trigger: 'blur' },
    { type: 'email', message: t('profile.rules.truemail'), trigger: ['blur', 'change'] }
  ],
  mobile: [
    { required: true, message: t('profile.rules.phone'), trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: t('profile.rules.truephone'), trigger: 'blur' }
  ]
})

const submit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await updateUserProfile(formModel as UserProfileUpdateReqVO)
        message.success(t('common.updateSuccess'))
        const profile = await init()
        await userStore.setUserNicknameAction(profile.nickname)
        emit('success')
      } finally {
        loading.value = false
      }
    }
  })
}

const init = async () => {
  const res = await getUserProfile()
  userProfile.value = res
  formModel.nickname = res.nickname
  formModel.sex = res.sex
  formModel.mobile = res.mobile
  formModel.email = res.email
  return res
}

onMounted(() => {
  init()
})
</script>

<style lang="scss" scoped>
.basic-info-container {
  max-width: 100%;
}

.premium-form {
  .form-section {
    margin-bottom: 40px;

    .section-title {
      font-size: 16px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 20px;
      padding-left: 12px;
      border-left: 4px solid #00B955;
      line-height: 1;
    }
  }

  .info-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 24px;
    background: #F9FAFB;
    padding: 20px;
    border-radius: 12px;
    border: 1px solid #E5E7EB;

    @supports (display: grid) {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
    }

    @media (max-width: 768px) {
      @supports (display: grid) {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex-basis: calc(33.333% - 16px);
      min-width: 0;

      @supports (display: grid) {
        flex-basis: auto;
      }

      .label {
        font-size: 13px;
        color: #6B7280;
      }

      .value-box {
        font-size: 15px;
        font-weight: 600;
        color: #1F2937;
        min-height: 24px;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
      }

      .role-tag {
        border-color: rgba(0, 185, 85, 0.2);
        background-color: rgba(0, 185, 85, 0.05);
        color: #00B955;
      }
    }
  }

  :deep(.el-form-item__label) {
    font-weight: 500;
    color: #374151;
    padding-bottom: 8px;
  }

  :deep(.el-input__wrapper) {
    box-shadow: 0 0 0 1px #E5E7EB inset;
    padding: 8px 12px;
    border-radius: 8px;
    transition: box-shadow 0.2s ease;

    &:hover {
      box-shadow: 0 0 0 1px #9CA3AF inset;
    }

    &.is-focus {
      box-shadow: 0 0 0 2px rgba(0, 185, 85, 0.2) inset, 0 0 0 1px #00B955 inset;
    }
  }

  :deep(.el-radio-group) {
    width: 100%;

    .el-radio-button {
      .el-radio-button__inner {
        width: 100%;
        border: 1px solid #E5E7EB;
        background: #fff;
        padding: 0 20px;
        height: 54px !important;
        line-height: 52px !important;
        font-weight: 500;
        color: #6B7280;
        box-shadow: none !important;

        &:hover {
          color: #00B955;
        }
      }
    }

    .el-radio-button:first-child .el-radio-button__inner {
      border-radius: 8px 0 0 8px;
    }
    .el-radio-button:last-child .el-radio-button__inner {
      border-radius: 0 8px 8px 0;
    }

    .el-radio-button.is-active .el-radio-button__inner {
      background-color: #00B955;
      border-color: #00B955;
      color: #fff;
      box-shadow: none;
    }
  }

  .form-actions {
    margin-top: 40px;
    display: flex;
    gap: 16px;

    button {
      height: 44px;
      padding: 0 32px;
      font-weight: 600;
      border-radius: 8px;
      font-size: 15px;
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
      background: #FFFFFF;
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
