<template>
  <div class="inquiry-doctor-page">
    <div v-if="loading" class="loading-container">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>加载中...</span>
    </div>

    <template v-else>
      <!-- 无问诊权限 -->
      <main v-if="!hasPermission" class="no-permission">
        <ContentWrap>
          <el-empty description="暂无问诊权限" />
        </ContentWrap>
      </main>

      <!-- 问诊表单 -->
      <main v-else class="inquiry-main">
        <div class="inquiry-form-container">
          <div class="inquiry-form-scroll">
            <!-- 问诊方式 -->
            <ContentWrap v-if="showInquiryType" :body-style="sectionBodyStyle" :class="['inquiry-section-card', 'inquiry-section-card--first']">
              <div class="section-head">
                <span class="section-head__bar" aria-hidden="true"></span>
                <h3 class="section-head__title">问诊方式</h3>
              </div>
              <div class="inquiry-type-box" role="radiogroup" aria-label="问诊方式">
                <div
                  :class="['inquiry-type-item', { active: inquiryWayType === 1 }]"
                  role="radio"
                  :aria-checked="inquiryWayType === 1"
                  tabindex="0"
                  @click="selectInquiryType(1)"
                  @keydown.enter.prevent="selectInquiryType(1)"
                  @keydown.space.prevent="selectInquiryType(1)"
                >
                  <i class="icon-text" aria-hidden="true"></i>
                  <span>图文问诊</span>
                </div>
                <div
                  :class="['inquiry-type-item', { active: inquiryWayType === 2 }]"
                  role="radio"
                  :aria-checked="inquiryWayType === 2"
                  tabindex="0"
                  @click="selectInquiryType(2)"
                  @keydown.enter.prevent="selectInquiryType(2)"
                  @keydown.space.prevent="selectInquiryType(2)"
                >
                  <i class="icon-video" aria-hidden="true"></i>
                  <span>视频问诊</span>
                </div>
              </div>
            </ContentWrap>

            <!-- 患者信息 -->
            <ContentWrap :body-style="sectionBodyStyle" class="inquiry-section-card">
              <div class="section-head">
                <span class="section-head__bar" aria-hidden="true"></span>
                <h3 class="section-head__title">患者信息</h3>
              </div>
              <el-form
                class="patient-form"
                :model="formData.patient"
                :rules="patientRules"
                ref="patientFormRef"
                label-width="128px"
                label-position="right"
              >
                <el-row :gutter="24" class="patient-form-row">
                  <el-col :span="8">
                    <el-form-item label="患者姓名" prop="patientName">
                      <el-input
                        v-model="formData.patient.patientName"
                        placeholder="请输入"
                        maxlength="20"
                        clearable
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="手机号" prop="patientMobile">
                      <el-input
                        v-model="formData.patient.patientMobile"
                        placeholder="请输入"
                        maxlength="11"
                        clearable
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="身份证号" prop="patientIdCard">
                      <el-input
                        v-model="formData.patient.patientIdCard"
                        placeholder="请输入"
                        maxlength="18"
                        clearable
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24" class="patient-form-row patient-form-row--gap">
                  <el-col :span="8">
                    <el-form-item label="年龄" prop="patientAge">
                      <div class="h-box patient-age-row">
                        <el-input-number
                          class="patient-age-input"
                          v-model="formData.patient.patientAge"
                          :min="0"
                          :max="150"
                          :maxlength="3"
                          :controls="false"
                          placeholder="请输入"
                        />
                        <span class="unit-label">岁</span>
                      </div>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="性别" prop="patientSex">
                      <el-radio-group v-model="formData.patient.patientSex" class="sex-radio-group">
                        <el-radio :value="1" size="large">男</el-radio>
                        <el-radio :value="2" size="large">女</el-radio>
                      </el-radio-group>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </ContentWrap>

            <!-- 病情描述 -->
            <ContentWrap :body-style="sectionBodyStyle" class="inquiry-section-card">
              <div class="section-head">
                <span class="section-head__bar" aria-hidden="true"></span>
                <h3 class="section-head__title">病情描述</h3>
              </div>
              <div class="illness-field">
                <el-input
                  v-model="formData.illnessDescription"
                  type="textarea"
                  :rows="5"
                  placeholder="请详细描述您的症状、持续时间、既往病史等信息"
                  maxlength="500"
                  show-word-limit
                />
              </div>
            </ContentWrap>

            <!-- 图片上传 -->
            <ContentWrap :body-style="sectionBodyStyle" class="inquiry-section-card">
              <div class="section-head">
                <span class="section-head__bar" aria-hidden="true"></span>
                <h3 class="section-head__title">上传图片</h3>
                <span class="section-head__tip">（选填，最多9张）</span>
              </div>
              <div class="upload-wrap">
                <el-upload
                  v-model:file-list="formData.images"
                  action="#"
                  list-type="picture-card"
                  :auto-upload="false"
                  :limit="9"
                  :on-preview="handlePictureCardPreview"
                  :on-remove="handleRemove"
                >
                  <el-icon><Plus /></el-icon>
                </el-upload>
                <el-dialog v-model="dialogVisible" title="图片预览" append-to-body>
                  <img class="preview-img" :src="dialogImageUrl" alt="预览" />
                </el-dialog>
              </div>
            </ContentWrap>

            <!-- 视频问诊：过敏史 -->
            <ContentWrap v-if="inquiryWayType === 2" :body-style="sectionBodyStyle" class="inquiry-section-card inquiry-section-card--last">
              <div class="section-head">
                <span class="section-head__bar" aria-hidden="true"></span>
                <h3 class="section-head__title">过敏史</h3>
              </div>
              <div class="allergy-wrap">
                <el-checkbox-group v-model="formData.allergic" class="allergy-checkboxes">
                  <el-checkbox :value="-1" @change="handleAllergicNone">无</el-checkbox>
                  <el-checkbox v-for="item in allergyOptions" :key="item" :value="item">
                    {{ item }}
                  </el-checkbox>
                </el-checkbox-group>
                <div class="custom-allergy">
                  <el-input
                    v-model="customAllergy"
                    placeholder="请输入其他过敏史"
                    maxlength="50"
                    clearable
                    class="custom-allergy__input"
                  />
                  <el-button type="primary" class="custom-allergy__btn" @click="addCustomAllergy">
                    添加
                  </el-button>
                </div>
              </div>
            </ContentWrap>

          </div>
          <!-- 操作区 -->
          <footer class="form-actions">
            <el-button type="primary" size="large" :loading="submitting" @click="handleSubmit">
              提交问诊
            </el-button>
            <el-button size="large" @click="handleReset">重置</el-button>
          </footer>
        </div>
      </main>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Loading, Plus } from '@element-plus/icons-vue'
// import { InquiryDoctorApi } from '@/api/inquiry/doctor' // 对接后端后启用

defineOptions({ name: 'InquiryDoctorHome' })

/** 各区块卡片内边距，与后台其它页面统一 */
const sectionBodyStyle = { padding: '20px 24px 22px' }

const message = useMessage()
const loading = ref(true)
const submitting = ref(false)
const hasPermission = ref(true)
const showInquiryType = ref(true)
const inquiryWayType = ref(1) // 1=图文问诊 2=视频问诊
const dialogVisible = ref(false)
const dialogImageUrl = ref('')
const customAllergy = ref('')

const patientFormRef = ref()

// 表单数据
const formData = reactive({
  patient: {
    patientName: '',
    patientMobile: '',
    patientIdCard: '',
    patientAge: 0,
    patientSex: 1
  },
  illnessDescription: '',
  images: [] as any[],
  allergic: [] as string[],
  inquiryWayType: 1
})

// 过敏史选项
const allergyOptions = ref<string[]>([])

// 患者表单验证规则
const patientRules = {
  patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
  patientMobile: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  patientIdCard: [
    { pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/, message: '请输入正确的身份证号', trigger: 'blur' }
  ]
}

// 选择问诊方式
const selectInquiryType = (type: number) => {
  inquiryWayType.value = type
  formData.inquiryWayType = type
}

// 处理过敏史"无"选中
const handleAllergicNone = (checked: boolean) => {
  if (checked) {
    formData.allergic = [-1] as any
  }
}

// 添加自定义过敏史
const addCustomAllergy = () => {
  if (!customAllergy.value) return
  if (!formData.allergic.includes(customAllergy.value)) {
    formData.allergic.push(customAllergy.value)
  }
  customAllergy.value = ''
}

// 图片预览
const handlePictureCardPreview = (uploadFile: any) => {
  dialogImageUrl.value = uploadFile.url
  dialogVisible.value = true
}

// 图片删除
const handleRemove = (_file: any, fileList: any[]) => {
  formData.images = fileList
}

// 获取问诊权限
const getInquiryPermission = async () => {
  try {
    // TODO: 替换为实际 API 调用
    // const res = await InquiryDoctorApi.getInquiryPermission()
    // hasPermission.value = res.text || res.video
    hasPermission.value = true
  } catch (error) {
    console.error('获取问诊权限失败:', error)
    hasPermission.value = true // 默认允许访问
  }
}

// 获取过敏史选项
const getAllergyOptions = async () => {
  try {
    // TODO: 替换为实际 API 调用
    // const res = await InquiryDoctorApi.getAllergyList()
    // allergyOptions.value = res
    allergyOptions.value = ['青霉素', '磺胺类', '头孢类', '芒果', '海鲜']
  } catch (error) {
    console.error('获取过敏史选项失败:', error)
  }
}

// 提交问诊
const handleSubmit = async () => {
  try {
    // 表单验证
    await patientFormRef.value?.validate()

    submitting.value = true

    // TODO: 替换为实际 API 调用
    // const res = await InquiryDoctorApi.createInquiry({
    //   ...formData,
    //   inquiryWayType: inquiryWayType.value
    // })
    // message.success('提交成功')

    // 模拟提交
    await new Promise(resolve => setTimeout(resolve, 1000))
    message.success('提交成功')
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitting.value = false
  }
}

// 重置表单
const handleReset = () => {
  patientFormRef.value?.resetFields()
  formData.illnessDescription = ''
  formData.images = []
  formData.allergic = []
  customAllergy.value = ''
}

// 初始化
onMounted(async () => {
  loading.value = false
  await Promise.all([getInquiryPermission(), getAllergyOptions()])
  loading.value = false
})
</script>

<style lang="scss" scoped>
$brand: #00b955;
$text-main: #303133;
$text-sub: #606266;
$border: #e4e7ed;

.inquiry-doctor-page {
  background-color: #ffffff;
  min-height: 100%;
  box-sizing: border-box;

  /* 各区块间距统一变量 */
  --section-gap: 0px;
  --section-head-gap: 14px;

  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 280px;
    color: #909399;

    .el-icon {
      font-size: 32px;
      margin-bottom: 10px;
    }
  }

  .no-permission {
    :deep(.el-empty) {
      padding: 48px 0;
    }
  }

  .inquiry-main {
    height: 100%;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  /* 内容区：填满可用宽度，参考 saas-inquiry-admin 用百分比 padding */
  .inquiry-form-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 0 6%;
    overflow: hidden;

    &::-webkit-scrollbar {
      width: 0;
    }
  }

  .inquiry-form-scroll {
    flex: 1;
    overflow-y: auto;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 3px;

      &:hover {
        background: #a8a8a8;
      }
    }
  }

  /* 底部操作区 */
  footer.form-actions {
    flex-shrink: 0;
    padding: 16px 0 16px;
    background-color: #ffffff;
    box-sizing: border-box;
  }

  :deep(.inquiry-section-card.el-card) {
    border: none !important;
    box-shadow: none !important;
    /* 覆盖 ContentWrap 默认 mb-15px（两者叠加会导致间距翻倍），统一由 section-gap 控制 */
    margin-bottom: var(--section-gap) !important;
  }

  /* 第一个卡片：去掉上边距，内容区顶头 */
  :deep(.inquiry-section-card--first.el-card) {
    margin-top: 0;
  }

  /* 过敏史卡片（视频问诊最后一项）：与底部按钮之间稍紧一点 */
  :deep(.inquiry-section-card--last.el-card) {
    margin-bottom: 0;
  }

  :deep(.inquiry-section-card .el-card__body) {
    border-radius: 4px;
    padding-top: 20px;
  }

  /* 区块标题 */
  .section-head {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 6px 10px;
    margin: 0 0 var(--section-head-gap);
    padding-bottom: 12px;
    border-bottom: 1px solid $border;

    &__bar {
      width: 4px;
      height: 18px;
      border-radius: 2px;
      background: $brand;
      flex-shrink: 0;
      margin-top: 2px;
    }

    &__title {
      margin: 0;
      font-size: 17px;
      font-weight: 700;
      color: $text-main;
      line-height: 1.35;
      letter-spacing: 0.02em;
    }

    &__tip {
      font-size: 13px;
      color: #909399;
      font-weight: 400;
    }
  }

  /* 问诊方式 */
  .inquiry-type-box {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }

  .inquiry-type-item {
    flex: 1 1 200px;
    min-height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 14px 24px;
    border: 1px solid $border;
    border-radius: 8px;
    cursor: pointer;
    transition:
      border-color 0.2s,
      background 0.2s,
      box-shadow 0.2s;
    user-select: none;
    background: #fafafa;

    &:hover {
      border-color: rgba($brand, 0.55);
      background: #f6fff9;
    }

    &.active {
      border-color: $brand;
      background: linear-gradient(180deg, #f3fcf7 0%, #fff 100%);
      box-shadow: 0 0 0 1px rgba($brand, 0.12);

      span {
        color: #009948;
        font-weight: 600;
      }

      .icon-text,
      .icon-video {
        opacity: 1;
        filter: none;
      }
    }

    &:focus-visible {
      outline: 2px solid rgba($brand, 0.45);
      outline-offset: 2px;
    }

    i {
      width: 22px;
      height: 22px;
      margin-right: 10px;
      background-size: contain;
      background-repeat: no-repeat;
      background-position: center;
      opacity: 0.75;
      flex-shrink: 0;
    }

    .icon-text {
      background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23606666"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/></svg>');
    }

    .icon-video {
      background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23606666"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>');
    }

    span {
      font-size: 15px;
      font-weight: 500;
      color: $text-sub;
    }
  }

  /* 患者表单：统一行高与控件高度 */
  .patient-form {
    max-width: 100%;
  }

  .h-box {
    display: flex;
    flex-direction: row;
    align-items: center;
  }

  .w-100 {
    width: 100%;
  }

  .mg-t-lg {
    margin-top: 24px;
  }

  .mg-r-sm {
    margin-right: 16px;
  }

  .mg-l-sm {
    margin-left: 16px;
  }

  .patient-form-row--gap {
    margin-top: 24px;
  }

  .unit-label {
    margin-left: 8px;
    font-size: 14px;
    color: #606266;
    flex-shrink: 0;
  }

  .patient-age-input {
    width: 150px;
  }

  @media (max-width: 768px) {
    .patient-age-input {
      width: 100%;
    }
  }

  .illness-field {
    max-width: 100%;
  }

  .upload-wrap {
    :deep(.el-upload--picture-card) {
      width: 96px;
      height: 96px;
      border-radius: 8px;
      border-color: $border;
      transition: border-color 0.2s;

      &:hover {
        border-color: rgba($brand, 0.65);
      }
    }

    :deep(.el-upload-list--picture-card .el-upload-list__item) {
      width: 96px;
      height: 96px;
      border-radius: 8px;
    }
  }

  .preview-img {
    display: block;
    width: 100%;
    max-height: 70vh;
    object-fit: contain;
  }

  /* 过敏史 */
  .allergy-wrap {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .allergy-checkboxes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 4px;
    line-height: 1.6;
  }

  .custom-allergy {
    display: flex;
    flex-wrap: wrap;
    align-items: stretch;
    gap: 12px;
    max-width: 560px;

    &__input {
      flex: 1 1 220px;
      min-width: 180px;
    }

    &__btn {
      flex: 0 0 auto;
      min-width: 88px;
      height: 32px;
      padding: 0 20px;
    }
  }

  .form-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 12px 16px;
    padding-top: 20px;

    .el-button {
      min-width: 128px;
    }
  }
}

/* 表单项：与参考问诊表单一致 — 固定 label 宽度、内容区撑满、校验提示不占文档流避免行错位 */
:deep(.patient-form .el-form-item) {
  align-items: flex-start;
  margin-bottom: 0;
  position: relative;
  padding-bottom: 22px;
}

:deep(.patient-form .el-form-item__label) {
  color: #606266;
  font-weight: 500;
  line-height: 32px;
  height: auto;
}

:deep(.patient-form .el-form-item__content) {
  flex: 1;
  min-width: 0;
  width: 100%;
}

:deep(.patient-form .el-form-item__error) {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 2px;
  line-height: 1.3;
  z-index: 1;
}

:deep(.patient-form .el-input) {
  width: 100%;
}

:deep(.patient-form .el-input__wrapper) {
  border-radius: 6px;
}

:deep(.patient-age-input.el-input-number) {
  width: 150px;
}

@media (max-width: 768px) {
  :deep(.patient-age-input.el-input-number) {
    width: 100%;
  }
}

:deep(.patient-age-input .el-input__inner) {
  text-align: left;
}

:deep(.sex-radio-group) {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 20px;
  min-height: 32px;
}

:deep(.sex-radio-group .el-radio) {
  margin-right: 0;
}

:deep(.allergy-checkboxes .el-checkbox) {
  margin-right: 16px;
  margin-bottom: 4px;
}

:deep(.illness-field .el-textarea__inner) {
  border-radius: 8px;
  min-height: 120px;
  line-height: 1.6;
  font-size: 14px;
}
</style>
