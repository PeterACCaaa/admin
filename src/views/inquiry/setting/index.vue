<template>
  <div class="inquiry-setting-container">
    <ContentWrap>
      <el-tabs v-model="activeTab" class="setting-tabs">
        <!-- 基础配置 -->
        <el-tab-pane label="基础配置" name="basic">
          <div class="setting-section">
            <h4 class="section-title">问诊基础设置</h4>
            <el-form :model="basicForm" label-width="160px" class="setting-form">
              <el-form-item label="问诊服务开关">
                <el-switch v-model="basicForm.serviceEnabled" active-text="开启" inactive-text="关闭" />
              </el-form-item>
              <el-form-item label="问诊方式">
                <el-checkbox-group v-model="basicForm.inquiryTypes">
                  <el-checkbox :value="1">图文问诊</el-checkbox>
                  <el-checkbox :value="2">视频问诊</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="单次问诊时长(分钟)">
                <el-input-number v-model="basicForm.sessionDuration" :min="5" :max="60" :step="5" />
              </el-form-item>
              <el-form-item label="问诊超时自动关闭(分钟)">
                <el-input-number v-model="basicForm.autoCloseMinutes" :min="10" :max="1440" :step="10" />
              </el-form-item>
              <el-form-item label="处方有效期(天)">
                <el-input-number v-model="basicForm.prescriptionValidDays" :min="1" :max="30" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveBasic">保存配置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <!-- 审方配置 -->
        <el-tab-pane label="审方配置" name="audit">
          <div class="setting-section">
            <h4 class="section-title">处方审核设置</h4>
            <el-form :model="auditForm" label-width="160px" class="setting-form">
              <el-form-item label="审方模式">
                <el-radio-group v-model="auditForm.auditMode">
                  <el-radio :value="1">自动审方</el-radio>
                  <el-radio :value="2">人工审方</el-radio>
                  <el-radio :value="3">自动+人工</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="自动审方规则">
                <el-checkbox-group v-model="auditForm.autoRules">
                  <el-checkbox :value="1">药品禁忌检查</el-checkbox>
                  <el-checkbox :value="2">剂量范围检查</el-checkbox>
                  <el-checkbox :value="3">药物相互作用检查</el-checkbox>
                  <el-checkbox :value="4">重复用药检查</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="审方超时提醒(秒)">
                <el-input-number v-model="auditForm.auditTimeoutSeconds" :min="30" :max="600" :step="30" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveAudit">保存配置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <!-- 通知配置 -->
        <el-tab-pane label="通知配置" name="notify">
          <div class="setting-section">
            <h4 class="section-title">消息通知设置</h4>
            <el-form :model="notifyForm" label-width="160px" class="setting-form">
              <el-form-item label="患者通知">
                <el-checkbox-group v-model="notifyForm.patientNotify">
                  <el-checkbox :value="1">问诊接诊通知</el-checkbox>
                  <el-checkbox :value="2">处方开具通知</el-checkbox>
                  <el-checkbox :value="3">处方审核结果通知</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="医生通知">
                <el-checkbox-group v-model="notifyForm.doctorNotify">
                  <el-checkbox :value="1">新问诊提醒</el-checkbox>
                  <el-checkbox :value="2">处方驳回提醒</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item label="药师通知">
                <el-checkbox-group v-model="notifyForm.pharmacistNotify">
                  <el-checkbox :value="1">新处方待审提醒</el-checkbox>
                  <el-checkbox :value="2">审方超时提醒</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveNotify">保存配置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
      </el-tabs>
    </ContentWrap>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'InquirySetting' })

const message = useMessage()
const activeTab = ref('basic')

const basicForm = reactive({
  serviceEnabled: true,
  inquiryTypes: [1, 2],
  sessionDuration: 15,
  autoCloseMinutes: 30,
  prescriptionValidDays: 3
})

const auditForm = reactive({
  auditMode: 2,
  autoRules: [1, 2, 3],
  auditTimeoutSeconds: 120
})

const notifyForm = reactive({
  patientNotify: [1, 2, 3],
  doctorNotify: [1, 2],
  pharmacistNotify: [1, 2]
})

const saveBasic = () => { message.success('基础配置保存成功') }
const saveAudit = () => { message.success('审方配置保存成功') }
const saveNotify = () => { message.success('通知配置保存成功') }
</script>

<style lang="scss" scoped>
.setting-section {
  .section-title {
    font-size: 16px;
    font-weight: 700;
    color: #111827;
    margin-bottom: 24px;
    padding-left: 12px;
    border-left: 4px solid #00B955;
    line-height: 1;
  }
}

.setting-form {
  max-width: 700px;

  :deep(.el-form-item__label) {
    font-weight: 500;
    color: #374151;
  }
}

:deep(.setting-tabs) {
  .el-tabs__item.is-active {
    color: #00B955;
  }

  .el-tabs__active-bar {
    background-color: #00B955;
  }

  .el-tabs__item:hover {
    color: #00B955;
  }
}
</style>
