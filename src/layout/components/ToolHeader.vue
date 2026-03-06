<script lang="tsx">
import { defineComponent, computed } from 'vue'
import { ElIcon } from 'element-plus'
import { Sunny, Moon } from '@element-plus/icons-vue'
import { Message } from '@/layout/components//Message'
import { Collapse } from '@/layout/components/Collapse'
import { UserInfo } from '@/layout/components/UserInfo'
import { Screenfull } from '@/layout/components/Screenfull'
import { Breadcrumb } from '@/layout/components/Breadcrumb'
import { SizeDropdown } from '@/layout/components/SizeDropdown'
import { LocaleDropdown } from '@/layout/components/LocaleDropdown'
import { Logo } from '@/layout/components/Logo'
import RouterSearch from '@/components/RouterSearch/index.vue'
import TenantVisit from '@/layout/components/TenantVisit/index.vue'
import { useAppStore } from '@/store/modules/app'
import { useDesign } from '@/hooks/web/useDesign'
import { checkPermi } from '@/utils/permission'

const { getPrefixCls, variables } = useDesign()

const prefixCls = getPrefixCls('tool-header')

const appStore = useAppStore()

const breadcrumb = computed(() => appStore.getBreadcrumb)
const hamburger = computed(() => appStore.getHamburger)
const screenfull = computed(() => appStore.getScreenfull)
const search = computed(() => appStore.search)
const size = computed(() => appStore.getSize)
const layout = computed(() => appStore.getLayout)
const locale = computed(() => appStore.getLocale)
const message = computed(() => appStore.getMessage)
const logo = computed(() => appStore.getLogo)
const lightTheme = computed(() => appStore.getLightTheme)

const hasTenantVisitPermission = computed(
  () => import.meta.env.VITE_APP_TENANT_ENABLE === 'true' && checkPermi(['system:tenant:visit'])
)

const toggleTheme = () => {
  appStore.setLightTheme(!lightTheme.value)
}

export default defineComponent({
  name: 'ToolHeader',
  setup() {
    return () => (
      <div
        id={`${variables.namespace}-tool-header`}
        class={[
          prefixCls,
          'h-[var(--top-tool-height)] relative px-[var(--top-tool-p-x)] flex items-center justify-between',
          'dark:bg-[var(--el-bg-color)]'
        ]}
        style="background-color: var(--top-header-bg-color); color: var(--top-header-text-color);"
      >
        <div class="h-full flex items-center">
          {logo.value ? <Logo class="custom-hover"></Logo> : undefined}
          {hamburger.value && layout.value !== 'cutMenu' ? (
            <Collapse class="custom-hover" color="var(--top-header-text-color)"></Collapse>
          ) : undefined}
          {breadcrumb.value ? <Breadcrumb class="lt-md:hidden"></Breadcrumb> : undefined}
        </div>
        <div class="h-full flex items-center">
          {hasTenantVisitPermission.value ? <TenantVisit /> : undefined}
          {/* 主题切换按钮 */}
          <div
            class="theme-toggle-btn flex items-center justify-center w-[32px] h-[32px] rounded cursor-pointer hover:bg-[var(--top-header-hover-color)] transition-all mr-10px"
            onClick={toggleTheme}
            title={lightTheme.value ? '切换到深色主题' : '切换到浅色主题'}
          >
            <ElIcon size={18} color="var(--top-header-text-color)">
              {lightTheme.value ? <Sunny /> : <Moon />}
            </ElIcon>
          </div>
          {screenfull.value ? (
            <Screenfull class="custom-hover" color="var(--top-header-text-color)"></Screenfull>
          ) : undefined}
          {search.value ? <RouterSearch isModal={false} color="var(--top-header-text-color)" /> : undefined}
          {size.value ? (
            <SizeDropdown class="custom-hover" color="var(--top-header-text-color)"></SizeDropdown>
          ) : undefined}
          {locale.value ? (
            <LocaleDropdown
              class="custom-hover"
              color="var(--top-header-text-color)"
            ></LocaleDropdown>
          ) : undefined}
          {message.value ? (
            <Message class="custom-hover" color="var(--top-header-text-color)"></Message>
          ) : undefined}
          <UserInfo></UserInfo>
        </div>
      </div>
    )
  }
})
</script>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-tool-header;

.#{$prefix-cls} {
  transition: left var(--transition-time-02);
}
</style>
