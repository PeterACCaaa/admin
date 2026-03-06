<template>
  <div class="profile-page-container">
    <div class="settings-card">
      <div class="settings-sidebar">
        <div class="sidebar-header">
          <h2 class="page-title">{{ t('profile.user.title') }}</h2>
          <p class="page-subtitle">管理您的个人信息与安全设置</p>
        </div>

        <div class="nav-menu">
          <div
            class="nav-item"
            :class="{ active: activeTab === 'profile' }"
            @click="switchTab('profile')"
          >
            <div class="nav-icon">
              <Icon icon="ep:user" />
            </div>
            <div class="nav-text">
              <span class="title">{{ t('profile.info.basicInfo') }}</span>
              <span class="desc">个人资料、角色与联系方式</span>
            </div>
          </div>

          <div
            class="nav-item"
            :class="{ active: activeTab === 'security' }"
            @click="switchTab('security')"
          >
            <div class="nav-icon">
              <Icon icon="ep:lock" />
            </div>
            <div class="nav-text">
              <span class="title">{{ t('profile.info.resetPwd') }}</span>
              <span class="desc">修改密码与账户安全</span>
            </div>
          </div>

          <div
            class="nav-item"
            :class="{ active: activeTab === 'social' }"
            @click="switchTab('social')"
          >
            <div class="nav-icon">
              <Icon icon="ep:link" />
            </div>
            <div class="nav-text">
              <span class="title">{{ t('profile.info.userSocial') }}</span>
              <span class="desc">绑定第三方社交账号</span>
            </div>
          </div>
        </div>
      </div>

      <div class="settings-content">
        <div class="content-header">
          <h3>{{ tabTitle }}</h3>
        </div>

        <div class="content-body">
          <Transition name="fade-slide" mode="out-in">
            <div v-if="activeTab === 'profile'" key="profile">
              <BasicInfo @success="handleRefresh" />
            </div>
            <div v-else-if="activeTab === 'security'" key="security">
              <ResetPwd />
            </div>
            <div v-else key="social">
              <UserSocial v-model:activeName="activeTab" />
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { BasicInfo, ResetPwd, UserSocial } from './components'

const { t } = useI18n()
defineOptions({ name: 'Profile' })

const activeTab = ref('profile')

const tabTitle = computed(() => {
  const map: Record<string, string> = {
    profile: t('profile.info.basicInfo'),
    security: t('profile.info.resetPwd'),
    social: t('profile.info.userSocial')
  }
  return map[activeTab.value] || ''
})

const switchTab = (tab: string) => {
  activeTab.value = tab
}

const handleRefresh = () => {}
</script>

<style lang="scss" scoped>
$color-primary: #00B955;
$color-text-main: #1F2937;
$color-text-secondary: #6B7280;
$color-border: #E5E7EB;
$shadow-card: 0 10px 30px -5px rgba(0, 0, 0, 0.08);

.profile-page-container {
  min-height: calc(100vh - 120px);
  display: flex;
  justify-content: center;
  background-color: transparent;
}

.settings-card {
  display: flex;
  width: 100%;
  max-width: 100%;
  background: #FFFFFF;
  border-radius: 24px;
  box-shadow: $shadow-card;
  overflow: hidden;
  min-height: 600px;

  @media (max-width: 768px) {
    flex-direction: column;
  }
}

.settings-sidebar {
  width: 320px;
  background: #F8FAFC;
  padding: 32px;
  border-right: 1px solid $color-border;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;

  @media (max-width: 768px) {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid $color-border;
    padding: 20px;
  }

  .sidebar-header {
    margin-bottom: 32px;

    .page-title {
      font-size: 24px;
      font-weight: 800;
      color: $color-text-main;
      margin-bottom: 8px;
      letter-spacing: -0.02em;
    }

    .page-subtitle {
      font-size: 14px;
      color: $color-text-secondary;
      margin: 0;
    }
  }

  .nav-menu {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    padding: 16px;
    border-radius: 16px;
    cursor: pointer;
    transition: background 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
    border: 1px solid transparent;

    .nav-icon {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 16px;
      color: $color-text-secondary;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
      transition: color 0.3s ease, transform 0.3s ease;
      font-size: 20px;
    }

    .nav-text {
      display: flex;
      flex-direction: column;

      .title {
        font-size: 15px;
        font-weight: 600;
        color: $color-text-main;
        margin-bottom: 2px;
      }

      .desc {
        font-size: 12px;
        color: $color-text-secondary;
      }
    }

    &:hover {
      background: #FFFFFF;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);

      .nav-icon {
        color: $color-primary;
        transform: scale(1.05);
      }
    }

    &.active {
      background: #FFFFFF;
      border-color: rgba(0, 185, 85, 0.1);
      box-shadow: 0 8px 20px -4px rgba(0, 185, 85, 0.15);

      .nav-icon {
        background: $color-primary;
        color: #FFFFFF;
        box-shadow: 0 4px 10px rgba(0, 185, 85, 0.3);
      }

      .nav-text .title {
        color: $color-primary;
      }
    }
  }
}

.settings-content {
  flex: 1;
  padding: 40px;
  overflow-y: auto;

  @media (max-width: 768px) {
    padding: 24px;
  }

  .content-header {
    margin-bottom: 32px;
    padding-bottom: 20px;
    border-bottom: 1px solid $color-border;

    h3 {
      font-size: 20px;
      font-weight: 700;
      color: $color-text-main;
      margin: 0;
    }
  }
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(10px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}
</style>
