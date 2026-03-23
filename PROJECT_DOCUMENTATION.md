# 药安易管理系统 (yudao-ui-admin-vue3) 项目完整指南

> 项目版本：2025.12-snapshot | 基于 Vue 3 + Vite 5 + Element Plus 2.11 + TypeScript 5
> 官方文档：https://doc.iocoder.cn | 演示地址：http://dashboard-vue3.yudao.iocoder.cn

---

## 目录

- [一、项目概览](#一项目概览)
- [二、技术栈详解](#二技术栈详解)
- [三、项目结构](#三项目结构)
- [四、核心模块深度解析](#四核心模块深度解析)
- [五、开发规范](#五开发规范)
- [六、CRUD 页面开发指南](#六crud-页面开发指南)
- [七、API 层开发规范](#七api-层开发规范)
- [八、权限系统](#八权限系统)
- [九、路由系统](#九路由系统)
- [十、国际化](#十国际化)
- [十一、构建与部署](#十一构建与部署)
- [十二、常见问题与最佳实践](#十二常见问题与最佳实践)

---

## 一、项目概览

### 1.1 项目简介

药安易管理系统是一套**开源免费**的中后台管理系统前端解决方案，基于当前最主流的 Vue 3 + Vite 5 技术栈开发。该项目并非一个简单的管理后台模板，而是一套**工程化的企业级前端解决方案**，涵盖了从前端到后端的完整业务闭环（包括代码生成、工作流、支付等）。

### 1.2 核心特性

| 特性 | 说明 |
|------|------|
| **后端驱动菜单** | 菜单和权限由后端返回，前端动态生成路由，实现完全的权限控制 |
| **多端适配** | 支持经典布局、顶部菜单、分栏菜单等多种布局模式 |
| **代码生成** | 支持基于数据库表结构自动生成 CRUD 代码 |
| **工作流引擎** | 内置完整的 bpmn-js 流程设计器 |
| **租户隔离** | 支持多租户系统，页面级别切换 |
| **API 加密** | 支持请求和响应的 AES 加密 |
| **SSR 准备** | 通过 top-level-await 插件为未来 SSR 迁移做准备 |

### 1.3 技术选型

```
前端框架:     Vue 3.5.12 (Composition API + <script setup>)
构建工具:     Vite 5.1.4
UI 组件库:   Element Plus 2.11.1
状态管理:     Pinia 2.1.7 + pinia-plugin-persistedstate 3.2.1
路由:        Vue Router 4.4.5
类型系统:     TypeScript 5.3.3
样式:        SCSS + UnoCSS 原子化 CSS
国际化:      vue-i18n 9.10.2
HTTP 客户端:  Axios 1.9.0
图表:        ECharts 5.5.0
富文本:      WangEditor Next
流程引擎:    bpmn-js 17.9.2
代码规范:    ESLint + Prettier + Stylelint
包管理器:    pnpm >= 8.6.0
Node 版本:   >= 16.0.0
```

### 1.4 环境要求

- **Node.js**: >= 16.0.0（推荐 Node 18+）
- **pnpm**: >= 8.6.0（必须使用 pnpm，禁止使用 npm/yarn）
- **Git**: 2.x+

---

## 二、技术栈详解

### 2.1 核心框架

#### Vue 3 Composition API

项目全面采用 Vue 3 的 Composition API，使用 `<script setup>` 语法糖编写组件。这种方式的优势：

1. **更好的逻辑复用**：通过 composable 函数组织逻辑，比 mixin 更清晰
2. **更灵活的代码组织**：相关逻辑可以放在一起，而不是按选项类型分散
3. **更好的类型推断**：与 TypeScript 集成更好
4. **更小的生产包体积**：更好的 tree-shaking

```vue
<script lang="ts" setup>
defineOptions({ name: 'ComponentName' })

const message = useMessage()  // 自动导入
const { t } = useI18n()        // 自动导入

const loading = ref(true)
const list = ref([])

const getList = async () => {
  loading.value = true
  try {
    const data = await UserApi.getUserPage(queryParams)
    list.value = data.list
  } finally {
    loading.value = false
  }
}
</script>
```

#### TypeScript 5.3

项目使用 TypeScript 进行开发，关键类型定义位于 `types/` 目录：

- `env.d.ts` - 环境变量类型
- `global.d.ts` - 全局类型声明
- `router.d.ts` - 路由类型声明
- `auto-imports.d.ts` - 自动导入的类型（由 unplugin-auto-import 生成）
- `auto-components.d.ts` - 自动组件的类型（由 unplugin-vue-components 生成）

#### Vite 5.1

Vite 是下一代前端构建工具，核心特性：

- **极速开发启动**：基于 ESM，无需打包
- **热模块替换 (HMR)**：仅更新变更的模块
- **按需编译**：只在请求时编译
- **生产构建**：使用 Rollup 进行优化打包

### 2.2 UI 组件库：Element Plus

Element Plus 是 Element UI 的 Vue 3 版本，项目中使用的主要组件：

| 组件类别 | 主要组件 |
|---------|---------|
| 布局 | ElRow, ElCol, ElContainer, ElHeader, ElMain, ElAside |
| 表单 | ElForm, ElInput, ElSelect, ElDatePicker, ElSwitch |
| 数据 | ElTable, ElPagination, ElTree |
| 反馈 | ElMessage, ElMessageBox, ElNotification, ElLoading |
| 导航 | ElMenu, ElTabs, ElBreadcrumb, ElSteps |
| 数据展示 | ElCard, ElDescriptions, ElTag, ElBadge, ElProgress |
| 弹窗 | ElDialog, ElDrawer, ElPopover, ElTooltip |

**组件自动导入**：通过 `unplugin-vue-components` 和 `ElementPlusResolver`，Element Plus 的组件可以自动导入，无需手动 import。

### 2.3 状态管理：Pinia

Pinia 是 Vue 3 官方推荐的新一代状态管理库，替代了 Vuex。

项目的 Store 模块位于 `src/store/modules/`：

| Store | 说明 | 持久化 |
|-------|------|--------|
| `user.ts` | 用户信息、权限、登录/登出 | 否 |
| `permission.ts` | 路由权限、动态路由生成 | 否 |
| `app.ts` | 应用配置（布局、主题、语言等） | 是 |
| `tagsView.ts` | 标签页管理 | 是 |
| `dict.ts` | 字典缓存 | 否 |
| `locale.ts` | 国际化语言 | 是 |
| `lock.ts` | 锁屏状态 | 是 |

### 2.4 样式方案

#### SCSS

项目使用 SCSS 作为主要的 CSS 预处理器，所有 `.vue` 文件中的 `<style lang="scss">` 可以直接使用全局变量：

```scss
// 使用全局变量
.content {
  color: $text-color;
  padding: $spacing-base;
}
```

全局变量定义在 `src/styles/variables.scss`：

```scss
$namespace: v;
$elNamespace: el;
```

#### UnoCSS

UnoCSS 是一个即时的原子化 CSS 引擎，配置在 `uno.config.ts` 中：

```typescript
// 使用 UnoCSS 的类名
<div class="flex items-center justify-center p-4">
  <span class="text-16px text-gray-500">Hello</span>
</div>
```

### 2.5 构建插件生态

`build/vite/index.ts` 中注册的所有 Vite 插件：

| 插件 | 功能 |
|------|------|
| `@vitejs/plugin-vue` | Vue 3 单文件组件支持 |
| `@vitejs/plugin-vue-jsx` | Vue JSX/TSX 支持 |
| `unocss/vite` | UnoCSS 原子化 CSS |
| `vite-plugin-progress` | 构建进度条 |
| `vite-plugin-purge-icons` | 图标按需打包 |
| `unplugin-element-plus/vite` | Element Plus 按需导入 |
| `unplugin-auto-import/vite` | API 自动导入（ref, computed, watch 等） |
| `unplugin-vue-components/vite` | 组件自动导入 |
| `@intlify/unplugin-vue-i18n/vite` | 国际化支持 |
| `vite-plugin-svg-icons-ng` | SVG 图标加载 |
| `vite-plugin-compression` | Gzip 压缩 |
| `vite-plugin-eslint` | ESLint 检查 |
| `vite-plugin-ejs` | EJS 模板 |
| `vite-plugin-top-level-await` | 顶级 await 支持 |

---

## 三、项目结构

### 3.1 目录树

```
yudao-ui-admin-vue3/
├── build/                          # 构建配置
│   └── vite/
│       ├── index.ts               # Vite 插件配置（核心）
│       └── optimize.ts            # 依赖预构建配置
│
├── types/                          # TypeScript 类型定义
│   ├── env.d.ts                   # 环境变量类型
│   ├── global.d.ts               # 全局类型声明
│   └── router.d.ts               # 路由类型声明
│
├── src/                            # 源代码目录
│   ├── api/                       # API 接口层（按业务模块组织）
│   │   ├── bpm/                  # 工作流模块
│   │   ├── infra/                # 基础设施模块
│   │   ├── login/                # 登录模块
│   │   ├── pay/                  # 支付模块
│   │   └── system/               # 系统管理模块
│   │
│   ├── assets/                    # 静态资源
│   │   ├── svgs/                # SVG 图标文件
│   │   └── imgs/                # 图片资源
│   │
│   ├── components/               # 公共组件
│   │   ├── bpmnProcessDesigner/ # BPMN 流程设计器（完整版）
│   │   │   ├── package/
│   │   │   │   ├── penal/      # 属性面板（task, listeners, form 等）
│   │   │   │   ├── palette/    # 左侧工具栏
│   │   │   │   └── theme/      # 样式主题
│   │   │   ├── src/            # 核心工具
│   │   │   └── translations.ts # 国际化
│   │   ├── Icon/               # SVG 图标组件
│   │   └── index.ts           # 全局组件注册
│   │
│   ├── config/                   # 配置文件
│   │   └── axios/
│   │       ├── config.ts       # Axios 默认配置
│   │       ├── errorCode.ts    # 错误码映射
│   │       ├── index.ts        # 请求方法封装
│   │       └── service.ts      # Axios 实例（拦截器）
│   │
│   ├── directives/              # 自定义指令
│   │   ├── permission/
│   │   │   ├── hasPermi.ts    # 权限指令 v-hasPermi
│   │   │   └── hasRole.ts    # 角色指令 v-hasRole
│   │   └── index.ts           # 指令注册
│   │
│   ├── hooks/                   # 组合式函数（Composables）
│   │   └── web/
│   │       ├── useI18n.ts      # 国际化 hook
│   │       ├── useMessage.ts   # 消息弹窗 hook
│   │       ├── useTable.ts     # 表格 hook（核心 CRUD）
│   │       ├── useCrudSchemas.ts # CRUD Schema hook
│   │       ├── useTitle.ts     # 页面标题 hook
│   │       ├── useNProgress.ts # 进度条 hook
│   │       ├── usePageLoading.ts # 页面加载 hook
│   │       ├── useCache.ts    # 缓存 hook
│   │       └── useDict.ts     # 字典 hook
│   │
│   ├── layout/                  # 布局组件
│   │   ├── Layout.vue          # 主布局
│   │   └── components/
│   │       ├── AppView.vue     # 视图容器
│   │       ├── Breadcrumb/     # 面包屑
│   │       ├── Collapse/       # 折叠按钮
│   │       ├── ContextMenu/    # 右键菜单
│   │       ├── Footer/         # 页脚
│   │       ├── Logo/           # Logo
│   │       ├── Menu/           # 侧边菜单
│   │       ├── Message/        # 消息中心
│   │       ├── Screenfull/     # 全屏切换
│   │       ├── Setting/        # 设置面板
│   │       ├── SizeDropdown/   # 尺寸切换
│   │       ├── TabMenu/        # 标签菜单
│   │       ├── TagsView/       # 标签页视图
│   │       ├── TenantVisit/    # 租户访问
│   │       ├── ThemeSwitch/    # 主题切换
│   │       ├── ToolHeader.vue  # 顶部工具栏
│   │       └── UserInfo/       # 用户信息
│   │
│   ├── locales/                 # 国际化文件
│   │   ├── zh-CN.ts           # 简体中文
│   │   └── en.ts              # 英文
│   │
│   ├── plugins/                 # 插件配置
│   │   ├── elementPlus/       # Element Plus 配置
│   │   ├── vueI18n/           # 国际化配置
│   │   ├── formCreate/        # form-create 配置
│   │   ├── echarts/           # ECharts 全局注册
│   │   ├── svgIcon/          # SVG 图标加载
│   │   ├── unocss/           # UnoCSS 配置
│   │   └── tongji/           # 百度统计
│   │
│   ├── router/                 # 路由配置
│   │   ├── index.ts           # 路由入口
│   │   └── modules/
│   │       └── remaining.ts   # 静态路由（655 行）
│   │
│   ├── store/                  # Pinia 状态管理
│   │   ├── index.ts          # Store 入口
│   │   └── modules/
│   │       ├── user.ts       # 用户模块
│   │       ├── permission.ts  # 权限模块
│   │       ├── app.ts        # 应用配置
│   │       ├── tagsView.ts   # 标签页
│   │       ├── dict.ts       # 字典
│   │       ├── locale.ts     # 语言
│   │       ├── lock.ts       # 锁屏
│   │       ├── bpm/          # BPM 模块
│   │       └── mall/         # 商城模块
│   │
│   ├── styles/                 # 全局样式
│   │   ├── variables.scss    # SCSS 变量
│   │   ├── mixin.scss       # SCSS 混入
│   │   ├── index.scss       # 全局样式入口
│   │   └── common.scss      # 公共样式
│   │
│   ├── utils/                  # 工具函数
│   │   ├── auth.ts           # Token 管理
│   │   ├── routerHelper.ts   # 路由辅助（核心：generateRoute）
│   │   ├── tree.ts           # 树形结构处理
│   │   ├── dict.ts           # 字典处理
│   │   ├── formatTime.ts     # 时间格式化
│   │   ├── formRules.ts      # 表单验证规则
│   │   ├── download.ts       # 文件下载
│   │   ├── encrypt.ts        # AES 加密
│   │   ├── jsencrypt.ts      # RSA 加密
│   │   ├── color.ts          # 颜色处理
│   │   ├── constants.ts      # 常量定义
│   │   ├── permission.ts     # 权限判断
│   │   ├── is.ts             # 类型判断
│   │   └── file.ts           # 文件处理
│   │
│   ├── views/                  # 页面视图
│   │   ├── Home/             # 首页
│   │   ├── Login/            # 登录页
│   │   ├── Profile/          # 个人中心
│   │   ├── Error/            # 错误页（403/404/500）
│   │   ├── bpm/              # 工作流（60+ 页面）
│   │   ├── pay/              # 支付模块
│   │   ├── system/           # 系统管理
│   │   └── inquiry/          # 问诊模块
│   │
│   ├── App.vue                # 根组件
│   ├── main.ts               # 入口文件
│   └── permission.ts         # 路由守卫（核心）
│
├── public/                    # 静态资源（不会被构建）
│   ├── favicon.ico
│   └── logo.gif
│
├── .env                       # 通用环境变量
├── .env.local                 # 本地环境变量
├── .env.dev                   # 开发环境变量
├── .env.test                  # 测试环境变量
├── .env.stage                 # 预发布环境变量
├── .env.prod                  # 生产环境变量
│
├── index.html                 # 项目入口 HTML
├── package.json              # 项目配置
├── vite.config.ts            # Vite 配置
├── tsconfig.json             # TypeScript 配置
├── uno.config.ts            # UnoCSS 配置
├── postcss.config.js         # PostCSS 配置
├── .eslintrc.js             # ESLint 配置
├── prettier.config.js       # Prettier 配置
├── stylelint.config.js      # Stylelint 配置
└── README.md                 # 项目文档
```

### 3.2 文件命名规范

```
命名风格：kebab-case（短横线命名）
示例：
  - 组件文件：UserForm.vue, DeptTree.vue
  - 工具文件：useTable.ts, routerHelper.ts
  - API 文件：user/index.ts, dept/index.ts
  - 视图目录：system/user/, bpm/oa/leave/
```

### 3.3 环境变量文件

| 文件 | 用途 | 加载方式 |
|------|------|---------|
| `.env` | 所有环境的公共配置 | 始终加载 |
| `.env.local` | 本地开发覆盖（不上传 git） | 本地开发 |
| `.env.dev` | 开发环境 | `--mode dev` |
| `.env.test` | 测试环境 | `--mode test` |
| `.env.stage` | 预发布环境 | `--mode stage` |
| `.env.prod` | 生产环境 | `--mode prod` |

关键环境变量说明：

```properties
# 基础配置
VITE_APP_TITLE=全科诊所系统           # 项目标题
VITE_PORT=8080                       # 开发端口
VITE_OPEN=true                        # 自动打开浏览器
VITE_BASE_URL=http://localhost:48080 # 后端 API 地址
VITE_API_URL=/admin-api               # API 路径前缀

# 多租户
VITE_APP_TENANT_ENABLE=true           # 是否启用租户
VITE_APP_DEFAULT_LOGIN_TENANT=药安易源码 # 默认租户名
VITE_APP_DEFAULT_LOGIN_USERNAME=admin # 默认用户名
VITE_APP_DEFAULT_LOGIN_PASSWORD=admin123 # 默认密码

# API 加密
VITE_APP_API_ENCRYPT_ENABLE=true      # 是否启用加密
VITE_APP_API_ENCRYPT_HEADER=X-Api-Encrypt
VITE_APP_API_ENCRYPT_ALGORITHM=AES
```

---

## 四、核心模块深度解析

### 4.1 请求封装（Axios）

位置：`src/config/axios/`

#### 请求方法封装

`src/config/axios/index.ts` 提供了统一的请求方法：

```typescript
import request from '@/config/axios'

// GET 请求
const data = await request.get({ url: '/system/user/page', params })

// POST 请求
const res = await request.post({ url: '/system/user/create', data })

// PUT 请求
const res = await request.put({ url: '/system/user/update', data })

// DELETE 请求
const res = await request.delete({ url: '/system/user/delete', data })

// 文件上传
const res = await request.upload({ url: '/infra/file/upload', data: formData })

// 文件下载
const res = await request.download({ url: '/infra/file/export' })
```

#### Axios 实例配置

`src/config/axios/service.ts` 实现了完整的请求/响应拦截器：

**请求拦截器功能：**
1. 自动添加 `Authorization: Bearer {token}` 头
2. 自动添加 `tenant-id` 租户头
3. GET 请求添加 `Cache-Control: no-cache`
4. API 加密支持（请求数据 AES 加密）
5. 参数序列化（使用 qs）

**响应拦截器功能：**
1. 二进制数据直接返回（如文件下载）
2. API 解密支持（响应数据 AES 解密）
3. 令牌自动刷新机制（401 时使用 refresh_token 刷新）
4. 错误码映射与提示
5. 统一错误处理

#### 错误码处理

`src/config/axios/errorCode.ts` 定义了常见错误码：

| 错误码 | 说明 | 处理方式 |
|--------|------|---------|
| 200 | 成功 | 直接返回 data |
| 401 | 未认证 | 刷新令牌或跳转登录 |
| 500 | 服务器错误 | 提示错误信息 |
| 901 | 演示模式 | 提示演示模式无法写操作 |

### 4.2 权限系统

#### 权限指令

项目提供了两个权限指令：

**v-hasPermi**：按钮级别权限控制
```vue
<el-button v-hasPermi="['system:user:create']">新增</el-button>
<el-button v-hasPermi="['system:user:update', 'system:user:delete']">操作</el-button>
```

**v-hasRole**：角色级别权限控制
```vue
<el-button v-hasRole="['admin']">管理员按钮</el-button>
```

#### 权限判断方法

除了指令，还可以在 `<script>` 中使用判断方法：

```typescript
import { hasPermission, checkPermi } from '@/utils/permission'

// 判断是否有某个权限
const canEdit = checkPermi(['system:user:update'])

// 在模板中使用
<el-button v-if="checkPermi(['system:user:update'])">编辑</el-button>
```

#### 权限数据流

```
登录 → 获取用户信息 → 存储 permissions（Set<string>）
                                    ↓
                           指令/方法判断权限是否存在
```

### 4.3 路由系统

#### 路由分类

项目采用**后端驱动路由**的方案：

1. **静态路由**（`src/router/modules/remaining.ts`）：公共路由，如登录、404、首页
2. **动态路由**：由后端返回菜单数据，前端根据菜单配置动态生成

#### 路由生成流程

```typescript
// 1. 用户登录后，后端返回 menus（菜单树）
const userInfo = await getInfo()
// userInfo.menus 即为路由配置

// 2. 调用 generateRoutes 生成路由
await permissionStore.generateRoutes()

// 3. 动态添加路由
permissionStore.getAddRouters.forEach((route) => {
  router.addRoute(route)
})
```

#### 路由元信息（meta）

```typescript
{
  path: '/system/user',
  component: Layout,
  name: 'SystemUser',
  meta: {
    title: '用户管理',           // 菜单标题
    icon: 'ep:user',             // 菜单图标
    hidden: false,               // 是否隐藏
    noCache: false,             // 是否缓存
    alwaysShow: true,            // 总是显示根菜单
    breadcrumb: true,           // 是否显示面包屑
    affix: true,                 // 是否固定在标签页
    noTagsView: false,          // 是否不出现在标签页
    activeMenu: '/dashboard',   // 高亮的菜单路径
    canTo: true,                 // hidden 时是否可跳转
    rank: 10,                   // 菜单排序
    followAuth: '/dashboard'    // 跟随哪个路由过滤权限
  }
}
```

### 4.4 CRUD 表格组件

项目封装了强大的表格组件，位于 `src/components/Table/`。

#### useTable Hook

`src/hooks/web/useTable.ts` 提供了完整的表格状态管理：

```typescript
const { register, tableObject, methods } = useTable({
  getListApi: getUserPage,
  delListApi: deleteUser,
  exportListApi: exportUser,
  props: {
    // 可选：表格默认配置
    defaultSort: { prop: 'createTime', order: 'descending' }
  }
})

// 注册表格组件
const tableRef = ref()
onMounted(() => {
  register(tableRef)
})

// 表格状态
console.log(tableObject.loading)   // 加载状态
console.log(tableObject.tableList)  // 表格数据
console.log(tableObject.total)     // 总条数
console.log(tableObject.currentRow) // 当前行

// 方法
methods.getList()                  // 刷新列表
methods.setProps({ size: 'small' }) // 设置属性
methods.delList(ids, multiple)     // 删除
methods.exportList('用户数据.xls')  // 导出
methods.getSelections()            // 获取选中行
methods.setSearchParams(params)    // 设置查询参数
```

#### 表格组件使用

```vue
<template>
  <Table
    ref="tableRef"
    v-loading="tableObject.loading"
    :data="tableObject.tableList"
    :pagination="{ total: tableObject.total }"
    @register="register"
  >
    <el-table-column label="用户名称" prop="username" />
    <el-table-column label="状态" prop="status">
      <template #default="{ row }">
        <el-switch v-model="row.status" />
      </template>
    </el-table-column>
  </Table>
</template>
```

### 4.5 useCrudSchemas

`src/hooks/web/useCrudSchemas.ts` 提供了一种声明式的 CRUD Schema 定义方式，一次定义同时生成搜索表单、表格列、表单和详情：

```typescript
const { allSchemas } = useCrudSchemas([
  {
    field: 'username',
    label: '用户名称',
    search: { show: true, component: 'Input' },
    isTable: true,
    isForm: true,
    form: { component: 'Input', rules: required() }
  },
  {
    field: 'status',
    label: '状态',
    dictType: DICT_TYPE.COMMON_STATUS,
    isTable: true,
    table: { formatter: 'DictTag' },
    isForm: true,
    form: { component: 'Select' }
  },
  {
    field: 'createTime',
    label: '创建时间',
    isTable: true,
    table: { formatter: 'dateFormatter' },
    isSearch: true,
    search: { component: 'DatePicker', componentProps: { type: 'daterange' } }
  }
])

// allSchemas 包含：
// - allSchemas.searchSchema  搜索表单
// - allSchemas.tableColumns  表格列
// - allSchemas.formSchema    表单
// - allSchemas.detailSchema  详情
```

### 4.6 国际化（i18n）

#### 文件结构

- `src/locales/zh-CN.ts` - 简体中文
- `src/locales/en.ts` - 英文

#### 使用方式

**模板中使用：**
```vue
<template>
  <span>{{ t('common.success') }}</span>
</template>
```

**JS 中使用：**
```typescript
const { t } = useI18n()
const message = t('common.delMessage')
```

**TS 类型提示：**
```typescript
// 使用 useI18n 返回的类型
const { t }: { t: TFunction } = useI18n()
```

#### 常用国际化 key

```typescript
common: {
  ok: '确定', cancel: '取消', save: '保存',
  createSuccess: '新增成功', updateSuccess: '修改成功',
  delSuccess: '删除成功', delMessage: '是否删除所选中数据？',
  delNoData: '请选择需要删除的数据'
}
```

### 4.7 字典系统

项目内置了字典缓存机制，位于 `src/store/modules/dict.ts`。

#### 字典类型

```typescript
import { DICT_TYPE } from '@/utils/dict'

// 使用预定义的字典类型
DICT_TYPE.COMMON_STATUS      // common_status
DICT_TYPE.USER_SEX          // user_sex
DICT_TYPE.BPM_TASK_PRIORITY // bpm_task_priority
```

#### 字典使用

```vue
<template>
  <!-- 在模板中使用字典选项 -->
  <el-select>
    <el-option
      v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
      :key="dict.value"
      :label="dict.label"
      :value="dict.value"
    />
  </el-select>

  <!-- 使用 DictTag 组件自动显示标签 -->
  <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="0" />
</template>
```

```typescript
// 获取字典选项
getDictOptions(dictType)      // 字符串类型
getIntDictOptions(dictType)  // 整数类型
getBoolDictOptions(dictType)  // 布尔类型
```

---

## 五、开发规范

### 5.1 代码格式化

项目使用 Prettier + ESLint + Stylelint 三剑客保证代码风格统一。

#### Prettier 配置

`.prettierrc.js`：
```javascript
{
  printWidth: 100,        // 单行最大字符数
  tabWidth: 2,           // Tab 宽度
  useTabs: false,        // 使用空格而非 Tab
  semi: false,           // 不使用分号
  singleQuote: true,     // 使用单引号
  trailingComma: 'none', // 结尾不加逗号
  arrowParens: 'always', // 箭头函数总是有括号
  endOfLine: 'auto'     // 自动识别行尾
}
```

#### ESLint 配置

`.eslintrc.js` 继承的规则集：
- `plugin:vue/vue3-recommended` - Vue 3 推荐规则
- `plugin:@typescript-eslint/recommended` - TypeScript 推荐规则
- `prettier` + `plugin:prettier/recommended` - Prettier 集成
- `@unocss` - UnoCSS 支持

### 5.2 文件组织规范

#### 页面文件组织

一个完整的 CRUD 页面通常包含以下文件：

```
views/system/user/
├── index.vue              # 列表页（必须有）
├── UserForm.vue          # 新增/编辑表单（必须有）
├── UserImportForm.vue    # 导入表单（可选）
├── UserExportForm.vue    # 导出选项（可选）
├── UserAssignRoleForm.vue # 分配角色（可选）
└── DeptTree.vue          # 部门树组件（可选）
```

#### API 文件组织

```
src/api/system/user/
├── index.ts              # API 导出
└── types.ts              # 类型定义（可选）
```

### 5.3 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 文件名 | kebab-case | `user-form.vue`, `use-table.ts` |
| 组件名 | PascalCase | `UserForm`, `DeptTree` |
| 变量名 | camelCase | `userName`, `totalCount` |
| 常量名 | UPPER_SNAKE_CASE | `MAX_COUNT`, `DEFAULT_STATUS` |
| 类型名 | PascalCase | `UserVO`, `PageParam` |
| 接口名 | PascalCase + 后缀 | `UserVO`, `LoginDTO` |
| 枚举名 | PascalCase | `CommonStatusEnum` |
| CSS 类名 | kebab-case | `.user-list`, `.form-item` |

### 5.4 Vue 组件规范

#### script setup 规范

```vue
<template>
  <!-- 模板内容 -->
</template>

<script lang="ts" setup>
/**
 * 组件名称（必须）
 * 使用 defineOptions 定义组件名称
 */
defineOptions({ name: 'ComponentName' })

// 导入
import { ref, reactive, computed } from 'vue'
import { useMessage } from '@/hooks/web/useMessage'
import { DICT_TYPE } from '@/utils/dict'
import * as UserApi from '@/api/system/user'

// 初始化 hooks
const message = useMessage()
const { t } = useI18n()

// 响应式数据
const loading = ref(true)
const total = ref(0)
const list = ref<UserVO[]>([])

// 事件处理
const handleQuery = async () => {
  // ...
}

// 生命周期
onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
/* 使用 scoped 确保样式仅在当前组件生效 */
.component-wrapper {
  padding: 16px;
}
</style>
```

### 5.5 Git 提交规范

项目使用 Commitlint 校验提交信息，遵循 Conventional Commits 规范：

```
<type>(<scope>): <subject>

# type: feat | fix | docs | style | refactor | test | chore | perf | build | ci
# scope: user | dept | menu | role | api | config ...
# subject: 简短描述
```

示例：
```
feat(system): 新增用户导入功能
fix(api): 修复登录超时问题
docs(readme): 更新 API 文档
style(ui): 调整表格样式
refactor(permission): 重构权限判断逻辑
test(user): 添加用户管理单元测试
chore(deps): 升级 Element Plus 版本
```

---

## 六、CRUD 页面开发指南

### 6.1 标准 CRUD 页面结构

以用户管理页面为例，标准结构如下：

```
views/system/user/
├── index.vue          # 列表页（入口）
├── UserForm.vue       # 新增/编辑表单
├── UserImportForm.vue # 导入表单
└── DeptTree.vue      # 部门树组件
```

### 6.2 列表页开发

`views/system/user/index.vue` 完整示例：

```vue
<template>
  <!-- 搜索区域 -->
  <ContentWrap>
    <el-form :model="queryParams" :inline="true">
      <el-form-item label="用户名称" prop="username">
        <el-input v-model="queryParams.username" placeholder="请输入" />
      </el-form-item>
      <!-- 更多搜索项... -->
    </el-form>
  </ContentWrap>

  <!-- 操作按钮 -->
  <ContentWrap>
    <el-button type="primary" @click="openForm('create')">
      <Icon icon="ep:plus" /> 新增
    </el-button>
    <el-button type="success" @click="handleExport">
      <Icon icon="ep:download" /> 导出
    </el-button>
  </ContentWrap>

  <!-- 表格区域 -->
  <ContentWrap>
    <Table
      v-loading="loading"
      :data="list"
      @register="register"
    >
      <el-table-column label="用户名称" prop="username" />
      <el-table-column label="状态" prop="status">
        <template #default="{ row }">
          <el-switch v-model="row.status" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button type="primary" link @click="openForm('update', row.id)">
            <Icon icon="ep:edit" /> 修改
          </el-button>
          <el-button type="danger" link @click="handleDelete(row.id)">
            <Icon icon="ep:delete" /> 删除
          </el-button>
        </template>
      </el-table-column>
    </Table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗 -->
  <UserForm ref="formRef" @success="getList" />
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as UserApi from '@/api/system/user'
import UserForm from './UserForm.vue'

defineOptions({ name: 'SystemUser' })

const { t } = useI18n()
const message = useMessage()

// 表格相关
const loading = ref(true)
const total = ref(0)
const list = ref([])

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  username: undefined,
  status: undefined
})

// 注册表格
const tableRef = ref()
const register = (tableInstance: any) => {
  tableRef.value = tableInstance
}

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    const data = await UserApi.getUserPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

// 搜索
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

// 重置
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

// 新增/修改
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

// 删除
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await UserApi.deleteUser(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

// 导出
const handleExport = async () => {
  try {
    await message.exportConfirm()
    const data = await UserApi.exportUser(queryParams)
    download.excel(data, '用户数据.xls')
  } catch {}
}

onMounted(() => {
  getList()
})
</script>
```

### 6.3 表单页开发

`views/system/user/UserForm.vue` 示例：

```vue
<template>
  <Dialog v-model="visible" :title="title" width="600px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="80px"
    >
      <el-form-item label="用户名称" prop="username">
        <el-input v-model="formData.username" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="用户昵称" prop="nickname">
        <el-input v-model="formData.nickname" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="formData.email" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="手机号" prop="mobile">
        <el-input v-model="formData.mobile" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :loading="formLoading">
        确 定
      </el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { required } from '@/utils/formRules'
import * as UserApi from '@/api/system/user'

defineOptions({ name: 'UserForm' })

const { t } = useI18n()

const visible = ref(false)
const title = ref('')
const formLoading = ref(false)
const formData = reactive({
  id: undefined,
  username: '',
  nickname: '',
  email: '',
  mobile: '',
  status: 0
})
const formRules = reactive({
  username: [required()],
  nickname: [required()],
  email: [required()],
  mobile: [required()]
})
const formRef = ref()

// 打开弹窗
const open = async (type: string, id?: number) => {
  visible.value = true
  title.value = type === 'create' ? '新增用户' : '修改用户'
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      const data = await UserApi.getUser(id)
      Object.assign(formData, data)
    } finally {
      formLoading.value = false
    }
  }
}

// 提交表单
const submitForm = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return
  formLoading.value = true
  try {
    const data = formData.id
      ? await UserApi.updateUser(formData)
      : await UserApi.createUser(formData)
    visible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

// 重置表单
const resetForm = () => {
  formRef.value?.resetFields()
  Object.assign(formData, { id: undefined, username: '', nickname: '' })
}

defineEmits(['success'])
</script>
```

### 6.4 API 层开发

`src/api/system/user/index.ts` 示例：

```typescript
import request from '@/config/axios'

// ========== 类型定义 ==========
export interface UserVO {
  id: number
  username: string
  nickname: string
  email: string
  mobile: string
  status: number
  createTime: string
}

export interface PageParam {
  pageNo: number
  pageSize: number
  username?: string
  status?: number
}

// ========== API 方法 ==========

/** 获取用户分页 */
export const getUserPage = (params: PageParam) => {
  return request.get({ url: '/system/user/page', params })
}

/** 获取用户详情 */
export const getUser = (id: number) => {
  return request.get({ url: `/system/user/get?id=${id}` })
}

/** 创建用户 */
export const createUser = (data: UserVO) => {
  return request.post({ url: '/system/user/create', data })
}

/** 更新用户 */
export const updateUser = (data: UserVO) => {
  return request.put({ url: '/system/user/update', data })
}

/** 删除用户 */
export const deleteUser = (id: number) => {
  return request.delete({ url: `/system/user/delete?id=${id}` })
}

/** 导出用户 */
export const exportUser = (params: PageParam) => {
  return request.get({
    url: '/system/user/export',
    params,
    responseType: 'blob'
  })
}
```

### 6.5 权限控制

在按钮级别使用 `v-hasPermi` 指令控制权限：

```vue
<!-- 新增按钮 - 需要 system:user:create 权限 -->
<el-button type="primary" v-hasPermi="['system:user:create']">
  新增
</el-button>

<!-- 导出按钮 - 需要 system:user:export 权限 -->
<el-button v-hasPermi="['system:user:export']">
  导出
</el-button>

<!-- 修改按钮 - 需要 system:user:update 权限 -->
<el-button type="primary" link v-hasPermi="['system:user:update']">
  修改
</el-button>

<!-- 删除按钮 - 需要 system:user:delete 权限 -->
<el-button type="danger" link v-hasPermi="['system:user:delete']">
  删除
</el-button>

<!-- 批量删除 - 需要多个权限 -->
<el-button v-hasPermi="['system:user:delete']">
  批量删除
</el-button>
```

### 6.6 字典使用

```vue
<!-- Select 下拉选项 -->
<el-select v-model="formData.status">
  <el-option
    v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
    :key="dict.value"
    :label="dict.label"
    :value="dict.value"
  />
</el-select>

<!-- 表格中自动展示标签 -->
<el-table-column label="状态" prop="status">
  <template #default="{ row }">
    <DictTag :type="DICT_TYPE.COMMON_STATUS" :value="row.status" />
  </template>
</el-table-column>

<!-- 搜索表单中的字典下拉 -->
<el-form-item label="状态" prop="status">
  <el-select v-model="queryParams.status">
    <el-option label="全部" :value="undefined" />
    <el-option
      v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
      :key="dict.value"
      :label="dict.label"
      :value="dict.value"
    />
  </el-select>
</el-form-item>
```

---

## 七、API 层开发规范

### 7.1 API 文件结构

每个业务模块在 `src/api/` 下建立独立目录：

```
src/api/
├── system/
│   ├── user/
│   │   ├── index.ts      # 用户管理 API
│   │   └── types.ts     # 类型定义（可选）
│   ├── role/
│   │   └── index.ts      # 角色管理 API
│   └── menu/
│       └── index.ts      # 菜单管理 API
├── bpm/
│   ├── processInstance/
│   │   └── index.ts      # 流程实例 API
│   └── task/
│       └── index.ts      # 任务管理 API
└── login/
    └── index.ts          # 登录相关 API
```

### 7.2 API 方法命名规范

| 操作 | 方法名 | HTTP 方法 |
|------|--------|----------|
| 分页列表 | `getXxxPage` | GET |
| 详情 | `getXxx` | GET |
| 创建 | `createXxx` | POST |
| 更新 | `updateXxx` | PUT |
| 删除 | `deleteXxx` | DELETE |
| 导出 | `exportXxx` | GET |
| 导入 | `importXxx` | POST |
| 修改状态 | `updateXxxStatus` | PUT |
| 重置密码 | `resetXxxPassword` | PUT |

### 7.3 请求参数规范

```typescript
// 分页查询参数
interface PageParam {
  pageNo: number    // 页码
  pageSize: number  // 每页条数
  [key: string]: any  // 其他查询条件
}

// 创建/更新参数 - 使用 VO 后缀
interface UserVO {
  id?: number
  username: string
  nickname: string
  // ...
}
```

### 7.4 统一错误处理

所有 API 调用都应该有错误处理：

```typescript
const handleDelete = async (id: number) => {
  try {
    // 二次确认
    await message.delConfirm()
    // 调用 API
    await UserApi.deleteUser(id)
    // 成功提示
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {
    // 用户取消或 API 报错，无需处理
  }
}
```

---

## 八、权限系统

### 8.1 权限数据结构

用户登录后，后端返回的权限数据结构：

```typescript
interface UserInfoVO {
  user: {
    id: number
    username: string
    nickname: string
    avatar: string
  }
  permissions: string[]  // 权限标识列表，如 ['system:user:create', 'system:user:update']
  roles: string[]        // 角色列表，如 ['admin', 'developer']
  menus: AppCustomRouteRecordRaw[]  // 菜单树
}
```

### 8.2 权限标识规则

权限标识采用 `模块:资源:操作` 的格式：

```
system:user:create     # 系统模块-用户资源-创建操作
system:user:update     # 系统模块-用户资源-更新操作
system:user:delete     # 系统模块-用户资源-删除操作
system:user:export     # 系统模块-用户资源-导出操作
system:user:import     # 系统模块-用户资源-导入操作

bpm:processInstance:view # BPM模块-流程实例-查看
bpm:task:approve        # BPM模块-任务-审批

*:*:*                   # 超级管理员，拥有所有权限
```

### 8.3 权限使用场景

| 场景 | 使用方式 |
|------|---------|
| 按钮级别 | `v-hasPermi="['system:user:create']"` |
| 多个权限（满足其一） | `v-hasPermi="['system:user:update', 'system:user:delete']"` |
| 角色判断 | `v-hasRole="['admin']"` |
| JS 中判断 | `checkPermi(['system:user:update'])` |
| JS 中角色判断 | `checkRole(['admin'])` |

### 8.4 隐藏路由处理

对于 `hidden: true` 的路由，如果需要在某些条件下可访问，使用 `canTo: true`：

```typescript
{
  path: '/user/profile',
  component: Layout,
  meta: {
    hidden: true,
    canTo: true,  // 即使 hidden，也能通过 URL 访问
    title: '个人中心'
  }
}
```

---

## 九、路由系统

### 9.1 路由配置说明

#### 静态路由（remaining.ts）

定义公共路由，包括登录页、错误页、首页等：

```typescript
// 登录页
{
  path: '/login',
  component: () => import('@/views/Login/Login.vue'),
  name: 'Login',
  meta: {
    hidden: true,
    title: t('router.login')
  }
}

// 404
{
  path: '/404',
  component: () => import('@/views/Error/404.vue'),
  name: 'NoFound',
  meta: { hidden: true }
}

// 首页
{
  path: '/',
  component: Layout,
  redirect: '/index',
  children: [{
    path: 'index',
    component: () => import('@/views/Home/Index.vue'),
    name: 'Index',
    meta: { title: t('router.home'), icon: 'ep:home-filled', affix: true }
  }]
}
```

#### 动态路由生成

后端返回的菜单配置格式：

```typescript
interface AppCustomRouteRecordRaw {
  id: number
  parentId: number
  name: string           // 菜单名称
  path: string           // 路由路径
  component: string      // 组件路径
  componentName?: string // 组件名称（可选）
  icon: string          // 图标
  visible: boolean      // 是否显示
  keepAlive: boolean    // 是否缓存
  alwaysShow?: boolean  // 总是显示根菜单
  redirect?: string     // 重定向
}
```

### 9.2 路由参数传递

后端菜单配置的 `component` 字段支持带查询参数：

```typescript
// 后端配置 component 为：/bpm/oa/leave/create?id=123
// 前端会自动解析，生成路由：
{
  path: '/bpm/oa/leave/create',
  name: 'OALeaveCreate',
  meta: {
    title: '发起 OA 请假',
    query: { id: '123' }
  }
}
```

### 9.3 外部链接处理

如果菜单路径是外部链接，会自动生成外链路由：

```typescript
{
  path: 'https://doc.iocoder.cn',
  name: '文档',
  icon: 'ep:document'
}

// 生成：
{
  path: '/external-link',
  component: Layout,
  children: [{
    path: 'https://doc.iocoder.cn',
    name: '文档',
    meta: { name: '文档' }
  }]
}
```

### 9.4 布局模式

项目支持四种布局模式，通过 `src/store/modules/app.ts` 配置：

| 布局类型 | 说明 |
|---------|------|
| `classic` | 经典布局 - 左侧菜单 + 顶部 |
| `topMenu` | 顶部菜单 - 顶部导航 |
| `columnsMenu` | 分栏菜单 - 左侧一级 + 右侧二级 |
| `comprehensive` | 综合布局 - 三栏 |

---

## 十、国际化

### 10.1 国际化文件结构

```typescript
// src/locales/zh-CN.ts
export default {
  common: {
    ok: '确定',
    cancel: '取消',
    save: '保存',
    createSuccess: '新增成功',
    updateSuccess: '修改成功',
    delSuccess: '删除成功',
    delMessage: '是否删除所选中数据？',
    delNoData: '请选择需要删除的数据'
  },
  router: {
    login: '登录',
    home: '首页'
  },
  sys: {
    api: {
      errMsg401: '用户没有权限！',
      errMsg500: '服务器错误，请联系管理员！'
    }
  }
}

// src/locales/en.ts
export default {
  common: {
    ok: 'Confirm',
    cancel: 'Cancel',
    save: 'Save',
    createSuccess: 'Created successfully',
    updateSuccess: 'Updated successfully',
    delSuccess: 'Deleted successfully',
    delMessage: 'Are you sure to delete the selected data?',
    delNoData: 'Please select data to delete'
  }
}
```

### 10.2 动态语言切换

```typescript
import { useLocaleStoreWithOut } from '@/store/modules/locale'

const localeStore = useLocaleStoreWithOut()

// 切换语言
localeStore.setLocale('zh-CN')  // 中文
localeStore.setLocale('en')      // 英文
```

---

## 十一、构建与部署

### 11.1 开发环境启动

```bash
# 1. 安装依赖
pnpm install

# 2. 开发模式启动（使用 .env.local）
pnpm dev

# 3. 或使用指定环境
pnpm dev-server  # 使用 .env.dev
```

### 11.2 构建命令

```bash
# 本地构建
pnpm build:local

# 开发环境构建
pnpm build:dev

# 测试环境构建
pnpm build:test

# 预发布环境构建
pnpm build:stage

# 生产环境构建
pnpm build:prod
```

### 11.3 环境变量配置

#### 开发环境（.env.dev）

```properties
NODE_ENV=production
VITE_DEV=true
VITE_BASE_URL=http://api-dashboard.yudao.iocoder.cn
VITE_API_URL=/admin-api
VITE_SOURCEMAP=true
VITE_BASE_PATH=/
```

#### 生产环境（.env.prod）

```properties
NODE_ENV=production
VITE_DEV=false
VITE_BASE_URL=http://localhost:48080
VITE_API_URL=/admin-api
VITE_DROP_DEBUGGER=true
VITE_DROP_CONSOLE=true
VITE_SOURCEMAP=false
VITE_BASE_PATH=/
```

### 11.4 部署配置

#### Nginx 配置示例

```nginx
server {
    listen 80;
    server_name admin.yourdomain.com;
    root /var/www/yudao-admin/dist;
    index index.html;

    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理
    location /admin-api/ {
        proxy_pass http://backend:48080/admin-api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # 静态资源缓存
    location /static/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 11.5 构建产物

构建完成后，`dist/` 目录包含：

```
dist/
├── index.html
├── static/
│   ├── css/
│   ├── js/
│   └── images/
└── favicon.ico
```

---

## 十二、常见问题与最佳实践

### 12.1 常见问题

#### Q1: 如何添加一个新的业务模块？

1. 在 `src/api/` 下创建模块目录和 API 文件
2. 在 `src/views/` 下创建页面目录
3. 后端配置菜单，前端会自动生成路由
4. 在页面中使用 `v-hasPermi` 控制按钮权限

#### Q2: 如何使用字典？

1. 后端维护字典数据
2. 前端通过 `getIntDictOptions(DICT_TYPE.XXX)` 获取选项
3. 使用 `<DictTag>` 组件展示标签

#### Q3: 如何实现文件上传/下载？

```typescript
// 上传
const uploadFile = async (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return await request.upload({
    url: '/infra/file/upload',
    data: formData
  })
}

// 下载
const downloadFile = async (id: number) => {
  const res = await request.download({
    url: '/infra/file/download',
    params: { id }
  })
  download.excel(res, '文件.xls')
}
```

#### Q4: 如何使用 API 加密？

环境变量中配置加密参数：

```properties
VITE_APP_API_ENCRYPT_ENABLE=true
VITE_APP_API_ENCRYPT_HEADER=X-Api-Encrypt
VITE_APP_API_ENCRYPT_ALGORITHM=AES
VITE_APP_API_ENCRYPT_REQUEST_KEY=<密钥>
VITE_APP_API_ENCRYPT_RESPONSE_KEY=<密钥>
```

请求时设置加密头：

```typescript
request.post({
  url: '/xxx',
  data,
  headers: { isEncrypt: true }  // 启用加密
})
```

#### Q5: 多租户如何使用？

环境变量设置：

```properties
VITE_APP_TENANT_ENABLE=true
```

前端会自动在请求头中添加 `tenant-id`，登录页面支持选择租户。

### 12.2 最佳实践

#### 组件拆分

- 超过 200 行的页面应考虑拆分
- 独立的表单组件单独文件
- 复杂的表格操作单独文件

#### 性能优化

- 使用 `v-show` 替代频繁切换的 `v-if`
- 列表使用 `Pagination` 分页
- 大数据量使用虚拟滚动
- 图片懒加载

#### 代码复用

- 抽取公共的 SearchForm、TableColumn 等
- 使用 `useCrudSchemas` 减少重复代码
- 抽取公共的 composable

#### 类型安全

- 所有 API 返回值都定义类型
- 使用 `interface` 而非 `type` 定义数据结构
- 避免使用 `any`，使用 `unknown` 代替

### 12.3 调试技巧

#### Vue DevTools

安装 Vue DevTools 扩展，可以查看：
- 组件树
- 组件状态
- Pinia Store
- 路由

#### Vite 网络调试

开启 sourcemap 方便调试：

```properties
# .env.local
VITE_SOURCEMAP=true
```

#### API 调试

浏览器开发者工具 Network 面板：
- 查看请求/响应详情
- 复制请求为 cURL
- 重放请求

---

## 附录

### A. 项目命令速查

```bash
pnpm install          # 安装依赖
pnpm dev              # 开发启动
pnpm build:local      # 本地构建
pnpm build:prod       # 生产构建
pnpm lint:eslint      # ESLint 检查
pnpm lint:format      # Prettier 格式化
pnpm ts:check         # TypeScript 类型检查
pnpm clean            # 清理 node_modules
```

### B. 常用快捷键（VS Code）

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + Shift + P` | 命令面板 |
| `Ctrl + P` | 快速打开文件 |
| `Ctrl + Shift + F` | 全局搜索 |
| `Alt + Shift + F` | 格式化代码 |
| `F12` | 跳转到定义 |

### C. 官方资源

| 资源 | 链接 |
|------|------|
| 项目文档 | https://doc.iocoder.cn |
| 在线演示 | http://dashboard-vue3.yudao.iocoder.cn |
| 代码仓库 | https://gitee.com/yudaocode/yudao-ui-admin-vue3 |
| Element Plus | https://element-plus.org |
| Vue 3 | https://vuejs.org |
| Vite | https://vitejs.dev |
| Pinia | https://pinia.vuejs.org |

---

*文档版本：2025.12-snapshot*
*最后更新：2026-03-23*
