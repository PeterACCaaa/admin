<template>
  <div class="login-page">
    <!-- Logo 固定左上角 (PC) / 流式 (移动) -->
    <div class="page-logo">
      <img alt="" class="h-40px w-auto" src="@/assets/imgs/logo.png" />
    </div>

    <div class="page-body">
      <!-- 左侧品牌区 -->
      <div class="brand-side">
        <div class="brand-inner">
          <div class="brand-text">
            <h1 class="brand-title">
              {{ underlineToHump(appStore.getTitle) }}
            </h1>
            <p class="brand-desc">
              {{ t('login.welcome') }}<br />{{ t('login.message') }}
            </p>
          </div>
          <img class="brand-img" alt="" src="@/assets/svgs/login-box-bg.svg" />
        </div>
      </div>

      <!-- 右侧登录卡片 -->
      <div class="login-card" :class="{ 'is-shaking': isShaking }">
        <div class="card-header">
          <h2>{{ t('login.welcome') }}</h2>
          <p>{{ t('login.message') }}</p>
        </div>

        <!-- Tab 切换 -->
        <div class="login-tabs">
          <button
            type="button"
            :class="{ active: loginMethod === 'password' }"
            @click="handleTabChange('password')"
          >{{ t('login.login') }}</button>
          <button
            type="button"
            :class="{ active: loginMethod === 'mobile' }"
            @click="handleTabChange('mobile')"
          >{{ t('login.btnMobile') }}</button>
        </div>

        <!-- 表单 -->
        <el-form ref="formRef" :model="loginForm" :rules="loginRules" @submit.prevent="handleSubmit">
          <div class="fields-box">
            <!-- 密码登录 -->
            <div class="fields-panel" :class="{ visible: loginMethod === 'password' }">
              <div v-if="tenantEnable === 'true'" class="field">
                <label>{{ t('login.tenantNamePlaceholder') }}</label>
                <el-form-item prop="tenantName">
                  <el-input v-model="loginForm.tenantName" :placeholder="t('login.tenantNamePlaceholder')">
                    <template #prefix><el-icon><OfficeBuilding /></el-icon></template>
                  </el-input>
                </el-form-item>
              </div>
              <div class="field">
                <label>{{ t('login.usernamePlaceholder') }}</label>
                <el-form-item prop="username">
                  <el-input v-model="loginForm.username" :placeholder="t('login.usernamePlaceholder')">
                    <template #prefix><el-icon><User /></el-icon></template>
                  </el-input>
                </el-form-item>
              </div>
              <div class="field">
                <label>{{ t('login.passwordPlaceholder') }}</label>
                <el-form-item prop="password">
                  <el-input
                    v-model="loginForm.password"
                    :type="showPassword ? 'text' : 'password'"
                    :placeholder="t('login.passwordPlaceholder')"
                    @keyup.enter="handleSubmit"
                  >
                    <template #prefix><el-icon><Lock /></el-icon></template>
                    <template #suffix>
                      <el-icon class="pwd-eye" @click="showPassword = !showPassword">
                        <View v-if="!showPassword" /><Hide v-else />
                      </el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </div>
            </div>

            <!-- 手机登录占位：切换到 mobile 时保持结构 -->
            <div class="fields-panel" :class="{ visible: loginMethod === 'mobile' }">
              <div class="field">
                <label>{{ t('login.mobilePhone') || '手机号' }}</label>
                <el-form-item prop="mobile">
                  <el-input v-model="loginForm.mobile" placeholder="请输入手机号">
                    <template #prefix><el-icon><Iphone /></el-icon></template>
                  </el-input>
                </el-form-item>
              </div>
              <div class="field">
                <label>{{ t('login.smsCode') || '验证码' }}</label>
                <el-form-item prop="smsCode">
                  <div class="code-row">
                    <el-input v-model="loginForm.smsCode" placeholder="请输入验证码" maxlength="6">
                      <template #prefix><el-icon><Lock /></el-icon></template>
                    </el-input>
                    <el-button
                      :disabled="smsCountdown > 0"
                      :type="smsCountdown > 0 ? 'info' : 'primary'"
                      plain
                      @click="sendSmsCode"
                    >{{ smsCountdown > 0 ? `${smsCountdown}秒后重发` : '获取验证码' }}</el-button>
                  </div>
                </el-form-item>
              </div>
            </div>
          </div>

          <!-- 记住我 / 忘记密码 -->
          <div class="form-extra" :class="{ invisible: loginMethod === 'mobile' }">
            <el-checkbox v-model="loginForm.rememberMe">{{ t('login.remember') }}</el-checkbox>
            <span class="link" @click="setLoginState(LoginStateEnum.RESET_PASSWORD)">
              {{ t('login.forgetPassword') }}
            </span>
          </div>

          <el-button native-type="submit" type="primary" class="submit-btn" :loading="loginLoading">
            {{ loginLoading ? '登录中...' : t('login.login') }}
          </el-button>
        </el-form>

        <!-- 其他登录方式 -->
        <el-divider content-position="center">{{ t('login.otherLogin') }}</el-divider>
        <div class="social-login-row">
          <Icon
            v-for="(item, key) in socialList"
            :key="key"
            :icon="item.icon"
            :size="30"
            class="anticon cursor-pointer"
            color="#999"
            @click="doSocialLogin(item.type)"
          />
        </div>
      </div>
    </div>

    <!-- 滑块验证码 -->
    <Verify
      v-if="captchaEnable === 'true'"
      ref="verify"
      :captchaType="captchaType"
      :imgSize="{ width: '400px', height: '200px' }"
      mode="pop"
      @success="doLogin"
    />

    <!-- 登录成功过渡 -->
    <Transition name="fade-loading">
      <div v-if="isLoginSuccess" class="success-overlay">
        <div class="spinner"><i></i><i></i></div>
        <span>正在为您准备工作台...</span>
      </div>
    </Transition>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue'
import { underlineToHump } from '@/utils'
import { useAppStore } from '@/store/modules/app'
import { User, Lock, View, Hide, Iphone, OfficeBuilding } from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import { ElLoading } from 'element-plus'

import * as authUtil from '@/utils/auth'
import { usePermissionStore } from '@/store/modules/permission'
import * as LoginApi from '@/api/login'
import { sendSmsCode as sendSmsCodeApi, smsLogin as smsLoginApi } from '@/api/login'
import { LoginStateEnum, useLoginState } from './components/useLogin'

defineOptions({ name: 'Login' })

const { t } = useI18n()
const messageHook = useMessage()
const appStore = useAppStore()
const { currentRoute, push } = useRouter()
const permissionStore = usePermissionStore()
const { setLoginState } = useLoginState()

const formRef = ref<FormInstance>()
const verify = ref()
const captchaType = ref('blockPuzzle')
const captchaEnable = ref(import.meta.env.VITE_APP_CAPTCHA_ENABLE)
const tenantEnable = ref(import.meta.env.VITE_APP_TENANT_ENABLE)

const loginMethod = ref('password')
const showPassword = ref(false)
const loginLoading = ref(false)
const isShaking = ref(false)
const isLoginSuccess = ref(false)
const smsCountdown = ref(0)
const redirect = ref<string>('')

const loginForm = reactive({
  tenantName: import.meta.env.VITE_APP_DEFAULT_LOGIN_TENANT || '',
  username: import.meta.env.VITE_APP_DEFAULT_LOGIN_USERNAME || '',
  password: import.meta.env.VITE_APP_DEFAULT_LOGIN_PASSWORD || '',
  captchaVerification: '',
  rememberMe: true,
  mobile: '',
  smsCode: ''
})

const loginRules = {
  tenantName: [{ required: true, message: '请输入租户名称', trigger: 'blur' }],
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  mobile: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  smsCode: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
}

const socialList = [
  { icon: 'ant-design:wechat-filled', type: 30 },
  { icon: 'ant-design:dingtalk-circle-filled', type: 20 },
  { icon: 'ant-design:github-filled', type: 0 },
  { icon: 'ant-design:alipay-circle-filled', type: 0 }
]

const triggerShake = () => {
  isShaking.value = true
  setTimeout(() => (isShaking.value = false), 500)
}

const handleTabChange = (method: string) => {
  loginMethod.value = method
  formRef.value?.clearValidate()
}

const handleSubmit = () => {
  const fields =
    loginMethod.value === 'password'
      ? tenantEnable.value === 'true'
        ? ['tenantName', 'username', 'password']
        : ['username', 'password']
      : ['mobile', 'smsCode']

  formRef.value?.validateField(fields, (valid) => {
    if (valid) {
      if (captchaEnable.value === 'true') {
        verify.value.show()
      } else {
        doLogin({})
      }
    } else {
      triggerShake()
    }
  })
}

const getTenantId = async () => {
  if (tenantEnable.value === 'true') {
    const res = await LoginApi.getTenantIdByName(loginForm.tenantName)
    authUtil.setTenantId(res)
  }
}

const loading = ref()
const doLogin = async (params: any) => {
  loginLoading.value = true
  try {
    await getTenantId()
    let res: any

    if (loginMethod.value === 'mobile') {
      res = await smsLoginApi({ mobile: loginForm.mobile, code: loginForm.smsCode })
    } else {
      const loginDataForm = { ...loginForm }
      loginDataForm.captchaVerification = params.captchaVerification
      res = await LoginApi.login(loginDataForm)
      if (loginForm.rememberMe) {
        authUtil.setLoginForm(loginDataForm)
      } else {
        authUtil.removeLoginForm()
      }
    }

    if (!res) return

    isLoginSuccess.value = true
    loading.value = ElLoading.service({
      lock: true,
      text: '正在加载系统中...',
      background: 'rgba(0, 0, 0, 0.7)'
    })

    authUtil.setToken(res)

    if (!redirect.value) redirect.value = '/'
    if (redirect.value.indexOf('sso') !== -1) {
      window.location.href = window.location.href.replace('/login?redirect=', '')
    } else {
      setTimeout(() => {
        push({ path: redirect.value || permissionStore.addRouters[0].path })
      }, 800)
    }
  } catch {
    isLoginSuccess.value = false
  } finally {
    loginLoading.value = false
    loading.value?.close()
  }
}

const sendSmsCode = async () => {
  if (!loginForm.mobile) return messageHook.warning('请输入手机号')
  if (!/^1[3-9]\d{9}$/.test(loginForm.mobile)) return messageHook.warning('请输入正确的手机号码')
  try {
    await getTenantId()
    await sendSmsCodeApi({ mobile: loginForm.mobile, scene: 21 })
    messageHook.success('验证码已发送')
    smsCountdown.value = 60
    const timer = setInterval(() => {
      if (smsCountdown.value <= 1) {
        clearInterval(timer)
        smsCountdown.value = 0
      } else {
        smsCountdown.value--
      }
    }, 1000)
  } catch (e) {
    console.error('发送验证码失败:', e)
  }
}

const doSocialLogin = async (type: number) => {
  if (type === 0) {
    messageHook.error('此方式未配置')
  } else {
    loginLoading.value = true
    if (tenantEnable.value === 'true') {
      await getTenantId()
      if (!authUtil.getTenantId()) {
        try {
          const data = await messageHook.prompt('请输入租户名称', t('common.reminder'))
          if (data?.action !== 'confirm') throw 'cancel'
          const res = await LoginApi.getTenantIdByName(data.value)
          authUtil.setTenantId(res)
        } catch (error) {
          if (error === 'cancel') return
        } finally {
          loginLoading.value = false
        }
      }
    }
    const redirectUri =
      location.origin +
      '/social-login?' +
      encodeURIComponent(`type=${type}&redirect=${redirect.value || '/'}`)
    window.location.href = await LoginApi.socialAuthRedirect(type, encodeURIComponent(redirectUri))
  }
}

const getLoginFormCache = () => {
  const cached = authUtil.getLoginForm()
  if (cached) {
    loginForm.username = cached.username || loginForm.username
    loginForm.password = cached.password || loginForm.password
    loginForm.rememberMe = cached.rememberMe
    loginForm.tenantName = cached.tenantName || loginForm.tenantName
  }
}

const getTenantByWebsite = async () => {
  if (tenantEnable.value === 'true') {
    const website = location.host
    const res = await LoginApi.getTenantByWebsite(website)
    if (res) {
      loginForm.tenantName = res.name
      authUtil.setTenantId(res.id)
    }
  }
}

watch(
  () => currentRoute.value,
  (route: RouteLocationNormalizedLoaded) => {
    redirect.value = route?.query?.redirect as string
  },
  { immediate: true }
)

onMounted(() => {
  getLoginFormCache()
  getTenantByWebsite()
})
</script>

<style lang="scss" scoped>
$green: #10b981;
$green-dark: #059669;
$gray-50: #f8fafc;
$gray-100: #f1f5f9;
$gray-400: #94a3b8;
$gray-500: #64748b;
$gray-700: #334155;
$gray-900: #111827;
$radius: 12px;
$radius-lg: 24px;
$card-shadow: 0 20px 48px -12px rgba(0, 0, 0, 0.1);

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}

/* ── Page shell ── */
.login-page {
  min-height: 100vh;
  min-height: 100dvh;
  background: linear-gradient(145deg, #e8f5f0 0%, #f0faf7 40%, #f5f9fc 100%);
  display: flex;
  flex-direction: column;
  font-family: 'PingFang SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  overflow-x: hidden;
}

/* ── Logo ── */
.page-logo {
  padding: 16px 20px;
  flex-shrink: 0;

  img {
    display: block;
    height: 36px;
    width: auto;
  }

  @media (min-width: 1024px) {
    position: fixed;
    top: 20px;
    left: 28px;
    z-index: 10;
    padding: 0;
    img { height: 40px; }
  }
}

/* ── Body: brand + card ── */
.page-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 16px 32px;
  gap: 24px;

  @media (min-width: 1024px) {
    flex: unset;
    flex-direction: row;
    align-items: stretch;
    justify-content: center;
    max-width: 1280px;
    width: 100%;
    margin: auto;
    padding: 0 clamp(32px, 5vw, 80px);
    gap: clamp(48px, 6vw, 120px);
  }
}

/* ── Brand side ── */
.brand-side {
  width: 100%;
  max-width: 420px;
  animation: fadeUp 0.5s ease both;

  @media (min-width: 1024px) {
    flex: 1;
    max-width: 560px;
    display: flex;
  }
}

.brand-inner {
  display: flex;
  flex-direction: column;
  gap: 12px;

  @media (min-width: 1024px) {
    flex: 1;
    gap: 0;
    justify-content: space-between;
  }
}

.brand-title {
  font-size: 28px;
  font-weight: 800;
  line-height: 1.3;
  margin: 0;
  color: $green;

  @media (min-width: 1024px) {
    font-size: clamp(42px, 4vw, 64px);
    margin-bottom: 16px;
  }
}

.brand-desc {
  margin: 0;
  font-size: 14px;
  color: #555;
  line-height: 1.8;

  br { display: none; }

  @media (min-width: 1024px) {
    font-size: clamp(16px, 1.3vw, 22px);
    margin-bottom: 24px;
    br { display: inline; }
  }
}

.brand-text {
  @media (min-width: 1024px) {
    padding-top: 4px;
  }
}

.brand-img {
  display: none;

  @media (min-width: 1024px) {
    display: block;
    width: 100%;
    max-width: clamp(280px, 32vw, 480px);
    height: auto;
    object-fit: contain;
    align-self: flex-start;
    animation: fadeUp 0.6s ease 0.2s both;
  }
}

/* ── Login card ── */
.login-card {
  width: 100%;
  max-width: 420px;
  background: rgba(255, 255, 255, 0.96);
  border-radius: $radius-lg;
  padding: 28px 24px;
  box-shadow: $card-shadow;
  animation: fadeUp 0.45s ease 0.1s both;

  @media (min-width: 1024px) {
    flex-shrink: 0;
    width: clamp(380px, 30vw, 460px);
    max-width: 460px;
    padding: clamp(32px, 3vw, 48px);
    border-radius: clamp(24px, 2.5vw, 36px);
  }
}

.card-header {
  margin-bottom: 24px;

  h2 {
    font-size: 26px;
    font-weight: 800;
    color: $gray-900;
    margin: 0 0 8px;

    @media (min-width: 1024px) { font-size: 30px; }
  }

  p {
    margin: 0;
    font-size: 14px;
    color: #6b7280;
  }
}

/* ── Tabs ── */
.login-tabs {
  display: flex;
  gap: 6px;
  padding: 5px;
  background: $gray-100;
  border-radius: $radius;
  margin-bottom: 24px;

  button {
    flex: 1;
    padding: 9px 0;
    border: none;
    border-radius: 8px;
    background: transparent;
    font-size: 14px;
    font-weight: 600;
    color: $gray-500;
    cursor: pointer;
    transition: all 0.25s;

    &.active {
      background: #fff;
      color: $green;
      box-shadow: 0 2px 8px rgba($green, 0.12);
    }
  }
}

/* ── Form fields ── */
.fields-box {
  position: relative;
  min-height: 170px;
  margin-bottom: 12px;
}

.fields-panel {
  position: absolute;
  inset: 0;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateX(12px);
  transition: opacity 0.3s, transform 0.3s, visibility 0.3s;

  &.visible {
    position: relative;
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transform: none;
  }
}

.field {
  margin-bottom: 18px;

  label {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: $gray-700;
    margin-bottom: 6px;
  }
}

:deep(.el-form-item) { margin-bottom: 0; }
:deep(.el-form-item__error) {
  position: absolute;
  bottom: -17px;
  font-size: 12px;
}

:deep(.el-input__wrapper) {
  border-radius: $radius !important;
  padding: 8px 12px !important;
  background: $gray-50 !important;
  box-shadow: none !important;
  border: 1px solid #e2e8f0 !important;
  height: 44px;
  box-sizing: border-box;
  transition: border-color 0.25s, box-shadow 0.25s;

  &.is-focus {
    background: #fff !important;
    border-color: $green !important;
    box-shadow: 0 0 0 3px rgba($green, 0.1) !important;
  }
}

.pwd-eye { cursor: pointer; }

.code-row {
  display: flex;
  gap: 10px;

  .el-button {
    height: 44px !important;
    border-radius: $radius !important;
    font-weight: 600;
    white-space: nowrap;
    flex-shrink: 0;
  }

  @media (max-width: 420px) {
    flex-direction: column;
    .el-button { width: 100%; }
  }
}

/* ── Extra row ── */
.form-extra {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  transition: opacity 0.2s;

  &.invisible { opacity: 0; pointer-events: none; }
}

.link {
  color: $green;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s;
  &:hover { color: $green-dark; text-decoration: underline; }
}

/* ── Submit ── */
.submit-btn {
  width: 100%;
  height: 48px !important;
  border-radius: $radius !important;
  font-size: 16px !important;
  font-weight: 700 !important;
  background: linear-gradient(135deg, $green, $green-dark) !important;
  border: none !important;
  box-shadow: 0 8px 20px rgba($green, 0.25) !important;
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 12px 24px rgba($green, 0.3) !important;
  }
  &:active { transform: translateY(0); }
}

/* ── Social login ── */
.social-login-row {
  display: flex;
  justify-content: center;
  gap: 16px;
}

:deep(.anticon) {
  &:hover {
    color: var(--el-color-primary) !important;
  }
}

/* ── Shake ── */
.is-shaking { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }

@keyframes shake {
  10%, 90% { transform: translate3d(-1px, 0, 0); }
  20%, 80% { transform: translate3d(2px, 0, 0); }
  30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
  40%, 60% { transform: translate3d(4px, 0, 0); }
}

/* ── Success overlay ── */
.success-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;

  span {
    font-size: 17px;
    font-weight: 600;
    color: $gray-900;
    animation: pulse 1.5s infinite;
  }
}

.spinner {
  position: relative;
  width: 52px;
  height: 52px;

  i {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: $green;
    opacity: 0.6;
    animation: bounce 2s infinite ease-in-out;

    &:last-child { animation-delay: -1s; }
  }
}

@keyframes bounce {
  0%, 100% { transform: scale(0); }
  50% { transform: scale(1); }
}

@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
}

.fade-loading-enter-active,
.fade-loading-leave-active { transition: opacity 0.4s; }
.fade-loading-enter-from,
.fade-loading-leave-to { opacity: 0; }
</style>

<style lang="scss">
.dark .login-form {
  .el-divider__text {
    background-color: var(--login-bg-color);
  }
  .el-card {
    background-color: var(--login-bg-color);
  }
}
</style>
