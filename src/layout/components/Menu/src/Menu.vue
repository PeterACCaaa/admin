<script lang="tsx">
import { PropType } from 'vue'
import { ElMenu, ElScrollbar } from 'element-plus'
import { useAppStore } from '@/store/modules/app'
import { usePermissionStore } from '@/store/modules/permission'
import { useRenderMenuItem } from './components/useRenderMenuItem'
import { isUrl } from '@/utils/is'
import { useDesign } from '@/hooks/web/useDesign'
import { LayoutType } from '@/types/layout'

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('menu')

export default defineComponent({
  // eslint-disable-next-line vue/no-reserved-component-names
  name: 'Menu',
  props: {
    menuSelect: {
      type: Function as PropType<(index: string) => void>,
      default: undefined
    }
  },
  setup(props) {
    const appStore = useAppStore()

    const layout = computed(() => appStore.getLayout)

    const { push, currentRoute } = useRouter()

    const permissionStore = usePermissionStore()

    const menuMode = computed((): 'vertical' | 'horizontal' => {
      // 竖
      const vertical: LayoutType[] = ['classic', 'topLeft', 'cutMenu']

      if (vertical.includes(unref(layout))) {
        return 'vertical'
      } else {
        return 'horizontal'
      }
    })

    const routers = computed(() =>
      unref(layout) === 'cutMenu' ? permissionStore.getMenuTabRouters : permissionStore.getRouters
    )

    const collapse = computed(() => appStore.getCollapse)

    const uniqueOpened = computed(() => appStore.getUniqueOpened)

    const activeMenu = computed(() => {
      const { meta, path } = unref(currentRoute)
      // if set path, the sidebar will highlight the path you set
      if (meta.activeMenu) {
        return meta.activeMenu as string
      }
      return path
    })

    const menuSelect = (index: string) => {
      if (props.menuSelect) {
        props.menuSelect(index)
      }
      // 自定义事件
      if (isUrl(index)) {
        window.open(index)
      } else {
        push(index)
      }
    }

    const renderMenuWrap = () => {
      if (unref(layout) === 'top') {
        return renderMenu()
      } else {
        return <ElScrollbar>{renderMenu()}</ElScrollbar>
      }
    }

    const renderMenu = () => {
      return (
        <ElMenu
          defaultActive={unref(activeMenu)}
          mode={unref(menuMode)}
          collapse={
            unref(layout) === 'top' || unref(layout) === 'cutMenu' ? false : unref(collapse)
          }
          uniqueOpened={unref(layout) === 'top' ? false : unref(uniqueOpened)}
          backgroundColor="var(--left-menu-bg-color)"
          textColor="var(--left-menu-text-color)"
          activeTextColor="var(--left-menu-text-active-color)"
          popperClass={
            unref(menuMode) === 'vertical'
              ? `${prefixCls}-popper--vertical`
              : `${prefixCls}-popper--horizontal`
          }
          onSelect={menuSelect}
        >
          {{
            default: () => {
              const { renderMenuItem } = useRenderMenuItem(unref(menuMode))
              return renderMenuItem(unref(routers))
            }
          }}
        </ElMenu>
      )
    }

    return () => (
      <div
        id={prefixCls}
        class={[
          `${prefixCls} ${prefixCls}__${unref(menuMode)}`,
          'h-[100%] overflow-hidden flex-col bg-[var(--left-menu-bg-color)]',
          {
            'w-[var(--left-menu-min-width)]': unref(collapse) && unref(layout) !== 'cutMenu',
            'w-[var(--left-menu-max-width)]': !unref(collapse) && unref(layout) !== 'cutMenu'
          }
        ]}
      >
        {renderMenuWrap()}
      </div>
    )
  }
})
</script>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-menu;

.#{$prefix-cls} {
  position: relative;
  transition: width var(--transition-time-02);
  border-radius: 12px;
  overflow: hidden;

  :deep(.#{$elNamespace}-menu) {
    width: 100% !important;
    border-right: none;

    .is-active {
      & > .#{$elNamespace}-sub-menu__title {
        color: var(--left-menu-text-active-color) !important;
      }
    }

    .#{$elNamespace}-sub-menu__title,
    .#{$elNamespace}-menu-item {
      &:hover {
        color: var(--left-menu-text-active-color) !important;
        background-color: var(--left-menu-bg-light-color) !important;
      }
    }

    .#{$elNamespace}-menu-item.is-active {
      color: #fff !important;
      background-color: var(--left-menu-bg-active-color) !important;

      &:hover {
        background-color: var(--left-menu-bg-active-color) !important;
        color: #fff !important;
      }
    }

    .#{$elNamespace}-menu-item.is-active {
      position: relative;
    }

    /* 竖向展开：选中背景不贴边，带圆角 */
    &.#{$elNamespace}-menu--vertical:not(.#{$elNamespace}-menu--collapse)
      .#{$elNamespace}-menu-item.is-active {
      margin-left: var(--left-menu-item-active-margin-x);
      margin-right: var(--left-menu-item-active-margin-x);
      width: calc(100% - 2 * var(--left-menu-item-active-margin-x));
      border-radius: var(--left-menu-item-active-border-radius);
      box-sizing: border-box;
    }

    .#{$elNamespace}-menu {
      .#{$elNamespace}-sub-menu__title,
      .#{$elNamespace}-menu-item:not(.is-active) {
        background-color: var(--left-menu-bg-light-color) !important;
      }
    }
  }

  :deep(.#{$elNamespace}-menu--collapse) {
    width: var(--left-menu-min-width);

    & > .is-active,
    & > .is-active > .#{$elNamespace}-sub-menu__title {
      position: relative;
      background-color: var(--left-menu-collapse-bg-active-color) !important;
      color: #fff !important;
    }
  }

  :deep(.horizontal-collapse-transition) {
    .#{$prefix-cls}__title {
      display: none;
    }
  }

  &__vertical {
    :deep(.#{$elNamespace}-menu--vertical) {
      &:not(.#{$elNamespace}-menu--collapse) .#{$elNamespace}-sub-menu__title,
      .#{$elNamespace}-menu-item {
        padding-right: 0;
      }
    }
  }

  &__horizontal {
    height: calc(var(--top-tool-height)) !important;

    :deep(.#{$elNamespace}-menu--horizontal) {
      height: calc(var(--top-tool-height));
      border-bottom: none;
      & > .#{$elNamespace}-sub-menu.is-active {
        .#{$elNamespace}-sub-menu__title {
          border-bottom-color: var(--el-color-primary) !important;
        }
      }

      .#{$elNamespace}-menu-item.is-active {
        position: relative;

        &::after {
          display: none !important;
        }
      }

      .#{$prefix-cls}__title {
        /* stylelint-disable-next-line */
        max-height: calc(var(--top-tool-height) - 2px) !important;
        /* stylelint-disable-next-line */
        line-height: calc(var(--top-tool-height) - 2px);
      }
    }
  }
}
</style>

<style lang="scss">
$prefix-cls: #{$namespace}-menu-popper;
$menu-cls: #{$namespace}-menu;

.#{$prefix-cls}--vertical,
.#{$prefix-cls}--horizontal {
  .is-active {
    & > .el-sub-menu__title {
      color: var(--left-menu-text-active-color) !important;
    }
  }

  .el-sub-menu__title,
  .el-menu-item {
    &:hover {
      color: var(--left-menu-text-active-color) !important;
      background-color: var(--left-menu-bg-light-color) !important;
    }
  }

  .el-menu--vertical:not(.el-menu--collapse) .el-menu-item.is-active {
    margin-left: var(--left-menu-item-active-margin-x);
    margin-right: var(--left-menu-item-active-margin-x);
    width: calc(100% - 2 * var(--left-menu-item-active-margin-x));
    border-radius: var(--left-menu-item-active-border-radius);
    box-sizing: border-box;
  }

  .el-menu-item.is-active {
    position: relative;
    background-color: var(--left-menu-bg-active-color) !important;
    color: #fff !important;

    &:hover {
      background-color: var(--left-menu-bg-active-color) !important;
    }
  }
}

body.light-theme-menu {
  .#{$menu-cls} .el-menu {
    .el-sub-menu__title,
    .el-menu-item:not(.is-active) {
      &:hover {
        color: #00B955 !important;
        background-color: #F5F7FA !important;
      }
    }

    .el-sub-menu.is-active > .el-sub-menu__title {
      color: #00B955 !important;
    }

    .el-sub-menu:not(.is-active) > .el-sub-menu__title {
      &:hover {
        color: #00B955 !important;
      }
    }

    .el-menu .el-sub-menu__title,
    .el-menu .el-menu-item:not(.is-active) {
      background-color: #FFFFFF !important;

      &:hover {
        color: #00B955 !important;
        background-color: #F5F7FA !important;
      }
    }
  }

  .#{$prefix-cls}--vertical,
  .#{$prefix-cls}--horizontal {
    background-color: #FFFFFF !important;

    .el-sub-menu__title,
    .el-menu-item:not(.is-active) {
      &:hover {
        color: #00B955 !important;
        background-color: #F5F7FA !important;
      }
    }

    .is-active > .el-sub-menu__title {
      color: #00B955 !important;
    }

    .el-menu {
      background-color: #FFFFFF !important;

      .el-sub-menu__title,
      .el-menu-item:not(.is-active) {
        background-color: #FFFFFF !important;

        &:hover {
          color: #00B955 !important;
          background-color: #F5F7FA !important;
        }
      }
    }
  }
}
</style>
