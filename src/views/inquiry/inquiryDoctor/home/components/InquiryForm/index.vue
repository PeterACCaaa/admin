<template>
  <el-form
    :model="formData"
    :rules="formRules"
    ref="formRef"
    label-width="120px"
    label-position="right"
    class="inquiry-form"
  >
    <!-- 问诊方式 -->
    <div class="form-section">
      <div class="section-title">问诊方式</div>
      <div class="section-content">
        <el-form-item label="选择问诊方式">
          <el-radio-group v-model="formData.inquiryWayType">
            <el-radio :value="1">图文问诊</el-radio>
            <el-radio :value="2">视频问诊</el-radio>
          </el-radio-group>
        </el-form-item>
      </div>
    </div>

    <!-- 患者信息 -->
    <div class="form-section">
      <div class="section-title">患者信息</div>
      <div class="section-content">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="患者姓名" prop="patient.patientName">
              <el-input
                v-model="formData.patient.patientName"
                placeholder="请输入患者姓名"
                maxlength="20"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="手机号" prop="patient.patientMobile">
              <el-input
                v-model="formData.patient.patientMobile"
                placeholder="请输入手机号"
                maxlength="11"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="身份证号" prop="patient.patientIdCard">
              <el-input
                v-model="formData.patient.patientIdCard"
                placeholder="请输入身份证号"
                maxlength="18"
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="年龄" prop="patient.patientAge">
              <el-input-number
                v-model="formData.patient.patientAge"
                :min="0"
                :max="150"
                :controls="false"
                placeholder="请输入年龄"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="性别" prop="patient.patientSex">
              <el-radio-group v-model="formData.patient.patientSex">
                <el-radio :value="1">男</el-radio>
                <el-radio :value="2">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 家庭住址（可选） -->
        <el-row :gutter="20" v-if="showAddress">
          <el-col :span="24">
            <el-form-item label="家庭住址" prop="ext.patientAddress">
              <el-input
                v-model="formData.ext.patientAddress"
                placeholder="请输入家庭住址"
                maxlength="200"
                style="width: 60%"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </div>

    <!-- 病情描述 -->
    <div class="form-section">
      <div class="section-title">病情描述</div>
      <div class="section-content">
        <el-form-item label="主要症状" prop="mainSymptoms">
          <el-input
            v-model="formData.mainSymptoms"
            type="textarea"
            :rows="4"
            placeholder="请详细描述您的症状、持续时间、既往病史等信息"
            maxlength="500"
            show-word-limit
            style="width: 80%"
          />
        </el-form-item>

        <!-- 图片上传 -->
        <el-form-item label="上传图片">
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
          <el-dialog v-model="dialogVisible">
            <img w-full :src="dialogImageUrl" alt="Preview Image" style="width: 100%" />
          </el-dialog>
        </el-form-item>
      </div>
    </div>

    <!-- 视频问诊专属：过敏史 -->
    <div class="form-section" v-if="formData.inquiryWayType === 2">
      <div class="section-title">健康信息</div>
      <div class="section-content">
        <el-form-item label="过敏史">
          <el-checkbox-group v-model="formData.allergic">
            <el-checkbox :value="-1" @change="handleAllergicNone">无</el-checkbox>
            <el-checkbox
              v-for="item in allergyOptions"
              :key="item"
              :value="item"
            >
              {{ item }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="是否复诊">
          <el-radio-group v-model="formData.followUp">
            <el-radio :value="1">是</el-radio>
            <el-radio :value="0">否</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="肝肾功能异常">
          <el-radio-group v-model="formData.liverKidneyValue">
            <el-radio :value="0">无</el-radio>
            <el-radio :value="1">有</el-radio>
          </el-radio-group>
          <el-checkbox-group
            v-if="formData.liverKidneyValue === 1"
            v-model="formData.liverKidneyDetails"
            style="margin-left: 20px"
          >
            <el-checkbox label="肝功能异常">肝功能异常</el-checkbox>
            <el-checkbox label="肾功能异常">肾功能异常</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="妊娠/哺乳期" v-if="showPregnancyOption">
          <el-radio-group v-model="formData.gestationLactationValue">
            <el-radio :value="0">否</el-radio>
            <el-radio :value="1">是</el-radio>
          </el-radio-group>
        </el-form-item>
      </div>
    </div>

    <!-- 提交按钮 -->
    <div class="form-actions">
      <el-button type="primary" size="large" :loading="submitting" @click="handleSubmit">
        提交问诊
      </el-button>
      <el-button size="large" @click="handleReset">重置</el-button>
    </div>
  </el-form>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import { InquiryDoctorApi } from '@/api/inquiry/doctor'

defineOptions({ name: 'InquiryDoctorForm' })

const emit = defineEmits(['success', 'reset'])

const message = useMessage()

const formRef = ref()
const submitting = ref(false)
const dialogVisible = ref(false)
const dialogImageUrl = ref('')
const allergyOptions = ref<string[]>([])
const showAddress = ref(false)
const showPregnancyOption = ref(false)

// 表单数据
const formData = reactive({
  inquiryWayType: 1,
  patient: {
    patientName: '',
    patientMobile: '',
    patientIdCard: '',
    patientAge: 0,
    patientSex: 1
  },
  ext: {
    patientAddress: ''
  },
  mainSymptoms: '',
  images: [] as any[],
  allergic: [] as string[],
  followUp: 0,
  liverKidneyValue: 0,
  liverKidneyDetails: [] as string[],
  gestationLactationValue: 0
})

// 表单验证规则
const formRules = {
  'patient.patientName': [
    { required: true, message: '请输入患者姓名', trigger: 'blur' }
  ],
  'patient.patientMobile': [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  mainSymptoms: [
    { required: true, message: '请输入主要症状', trigger: 'blur' }
  ]
}

// 监听问诊方式变化
watch(
  () => formData.inquiryWayType,
  (newVal) => {
    if (newVal === 1) {
      // 图文问诊，重置视频问诊相关字段
      formData.allergic = []
      formData.followUp = 0
      formData.liverKidneyValue = 0
      formData.liverKidneyDetails = []
    }
  }
)

// 监听性别变化，用于判断是否显示妊娠/哺乳期选项
watch(
  () => formData.patient.patientSex,
  (newVal) => {
    showPregnancyOption.value = newVal === 2
  }
)

// 处理过敏史"无"选中
const handleAllergicNone = (checked: boolean) => {
  if (checked) {
    formData.allergic = [-1] as any
  }
}

// 图片预览
const handlePictureCardPreview = (uploadFile: any) => {
  dialogImageUrl.value = uploadFile.url
  dialogVisible.value = true
}

// 图片删除
const handleRemove = (file: any, fileList: any[]) => {
  formData.images = fileList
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

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value?.validate()

    submitting.value = true

    // TODO: 替换为实际 API 调用
    // const res = await InquiryDoctorApi.createInquiry({
    //   inquiryWayType: formData.inquiryWayType,
    //   patient: formData.patient,
    //   ext: formData.ext,
    //   mainSymptoms: formData.mainSymptoms,
    //   images: formData.images.map(img => img.url),
    //   allergic: formData.allergic,
    //   followUp: formData.followUp,
    //   liverKidneyValue: formData.liverKidneyValue,
    //   liverKidneyDetails: formData.liverKidneyDetails,
    //   gestationLactationValue: formData.gestationLactationValue
    // })

    // 模拟提交
    await new Promise(resolve => setTimeout(resolve, 1000))

    message.success('提交成功')
    emit('success')
    handleReset()
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitting.value = false
  }
}

// 重置表单
const handleReset = () => {
  formRef.value?.resetFields()
  formData.mainSymptoms = ''
  formData.images = []
  formData.allergic = []
  formData.followUp = 0
  formData.liverKidneyValue = 0
  formData.liverKidneyDetails = []
  formData.gestationLactationValue = 0
  emit('reset')
}

// 暴露方法给父组件
defineExpose({
  setLoading: (loading: boolean) => {
    submitting.value = loading
  }
})

// 初始化
onMounted(() => {
  getAllergyOptions()
})
</script>

<style lang="scss" scoped>
.inquiry-form {
  .form-section {
    background-color: #fff;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 20px;

    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 20px;
      padding-left: 12px;
      border-left: 4px solid #00b955;
    }
  }

  .form-actions {
    display: flex;
    justify-content: center;
    gap: 16px;
    padding: 20px;

    .el-button {
      min-width: 120px;
    }
  }
}

:deep(.el-radio-group) {
  .el-radio {
    margin-right: 20px;
  }
}

:deep(.el-checkbox-group) {
  .el-checkbox {
    margin-right: 16px;
  }
}
</style>
