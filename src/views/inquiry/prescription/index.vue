<template>
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="90px"
    >
      <el-form-item label="处方编号" prop="prescriptionNo">
        <el-input v-model="queryParams.prescriptionNo" placeholder="请输入处方编号" clearable class="!w-240px" />
      </el-form-item>
      <el-form-item label="患者姓名" prop="patientName">
        <el-input v-model="queryParams.patientName" placeholder="请输入患者姓名" clearable class="!w-240px" />
      </el-form-item>
      <el-form-item label="处方状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-240px">
          <el-option label="待审核" :value="0" />
          <el-option label="审核通过" :value="1" />
          <el-option label="审核驳回" :value="2" />
          <el-option label="已调配" :value="3" />
          <el-option label="已发药" :value="4" />
          <el-option label="已废弃" :value="5" />
        </el-select>
      </el-form-item>
      <el-form-item label="开方时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="success" plain @click="handleExport"><Icon icon="ep:download" class="mr-5px" /> 导出</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="处方编号" align="center" prop="prescriptionNo" min-width="180" />
      <el-table-column label="关联问诊单" align="center" prop="inquiryNo" min-width="180" />
      <el-table-column label="患者姓名" align="center" prop="patientName" min-width="100" />
      <el-table-column label="开方医生" align="center" prop="doctorName" min-width="100" />
      <el-table-column label="诊断" align="center" prop="diagnosis" min-width="200" show-overflow-tooltip />
      <el-table-column label="药品数量" align="center" prop="drugCount" min-width="90" />
      <el-table-column label="处方金额" align="center" prop="totalAmount" min-width="100">
        <template #default="{ row }">
          <span class="text-[#00B955] font-600">¥{{ row.totalAmount }}</span>
        </template>
      </el-table-column>
      <el-table-column label="处方状态" align="center" prop="status" min-width="100">
        <template #default="{ row }">
          <el-tag :type="prescriptionStatusType(row.status)" round>
            {{ prescriptionStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="开方时间" align="center" prop="createTime" min-width="180"
        :formatter="dateFormatter" />
      <el-table-column label="操作" align="center" fixed="right" min-width="150">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleDetail(row)">查看</el-button>
          <el-button v-if="row.status === 0" link type="warning" @click="handleAudit(row)">审核</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'

defineOptions({ name: 'InquiryPrescription' })

const loading = ref(false)
const total = ref(0)
const list = ref<any[]>([])
const queryFormRef = ref()
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  prescriptionNo: undefined,
  patientName: undefined,
  status: undefined,
  createTime: []
})

const prescriptionStatusText = (s: number) => {
  const m: Record<number, string> = { 0: '待审核', 1: '审核通过', 2: '审核驳回', 3: '已调配', 4: '已发药', 5: '已废弃' }
  return m[s] || '未知'
}
const prescriptionStatusType = (s: number) => {
  const m: Record<number, string> = { 0: 'warning', 1: 'success', 2: 'danger', 3: '', 4: 'info', 5: 'info' }
  return m[s] || 'info'
}

const getList = async () => {
  loading.value = true
  try {
    list.value = [
      { prescriptionNo: 'RX20250301001', inquiryNo: 'INQ20250301001', patientName: '张三', doctorName: '李医生', diagnosis: '上呼吸道感染', drugCount: 3, totalAmount: '68.50', status: 1, createTime: '2025-03-01 10:00:00' },
      { prescriptionNo: 'RX20250301002', inquiryNo: 'INQ20250301002', patientName: '王芳', doctorName: '赵医生', diagnosis: '急性胃炎', drugCount: 2, totalAmount: '45.00', status: 0, createTime: '2025-03-01 11:30:00' },
      { prescriptionNo: 'RX20250302001', inquiryNo: 'INQ20250302001', patientName: '刘伟', doctorName: '李医生', diagnosis: '高血压（2级）', drugCount: 4, totalAmount: '156.80', status: 3, createTime: '2025-03-02 14:30:00' },
      { prescriptionNo: 'RX20250302002', inquiryNo: 'INQ20250302002', patientName: '陈静', doctorName: '孙医生', diagnosis: '2型糖尿病', drugCount: 2, totalAmount: '230.00', status: 4, createTime: '2025-03-02 17:00:00' },
    ]
    total.value = 4
  } finally {
    loading.value = false
  }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const handleDetail = (row: any) => { console.log('查看处方:', row.prescriptionNo) }
const handleAudit = (row: any) => { console.log('审核处方:', row.prescriptionNo) }
const handleExport = () => { console.log('导出处方') }

onMounted(() => { getList() })
</script>
