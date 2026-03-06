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
      <el-form-item label="审方药师" prop="pharmacistName">
        <el-input v-model="queryParams.pharmacistName" placeholder="请输入药师姓名" clearable class="!w-240px" />
      </el-form-item>
      <el-form-item label="审核结果" prop="auditResult">
        <el-select v-model="queryParams.auditResult" placeholder="请选择" clearable class="!w-240px">
          <el-option label="通过" :value="1" />
          <el-option label="驳回" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="审核时间" prop="auditTime">
        <el-date-picker
          v-model="queryParams.auditTime"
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
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="审核编号" align="center" prop="auditNo" min-width="180" />
      <el-table-column label="处方编号" align="center" prop="prescriptionNo" min-width="180" />
      <el-table-column label="患者姓名" align="center" prop="patientName" min-width="100" />
      <el-table-column label="开方医生" align="center" prop="doctorName" min-width="100" />
      <el-table-column label="审方药师" align="center" prop="pharmacistName" min-width="100" />
      <el-table-column label="审核结果" align="center" prop="auditResult" min-width="100">
        <template #default="{ row }">
          <el-tag :type="row.auditResult === 1 ? 'success' : 'danger'" round>
            {{ row.auditResult === 1 ? '通过' : '驳回' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="审核备注" align="center" prop="auditRemark" min-width="200" show-overflow-tooltip />
      <el-table-column label="审核耗时" align="center" prop="auditDuration" min-width="100">
        <template #default="{ row }">{{ row.auditDuration }}秒</template>
      </el-table-column>
      <el-table-column label="审核时间" align="center" prop="auditTime" min-width="180"
        :formatter="dateFormatter" />
      <el-table-column label="操作" align="center" fixed="right" min-width="100">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleDetail(row)">详情</el-button>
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

defineOptions({ name: 'InquiryAuditRecord' })

const loading = ref(false)
const total = ref(0)
const list = ref<any[]>([])
const queryFormRef = ref()
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  prescriptionNo: undefined,
  pharmacistName: undefined,
  auditResult: undefined,
  auditTime: []
})

const getList = async () => {
  loading.value = true
  try {
    list.value = [
      { auditNo: 'AUD20250301001', prescriptionNo: 'RX20250301001', patientName: '张三', doctorName: '李医生', pharmacistName: '周药师', auditResult: 1, auditRemark: '处方合规，审核通过', auditDuration: 45, auditTime: '2025-03-01 10:15:00' },
      { auditNo: 'AUD20250301002', prescriptionNo: 'RX20250301002', patientName: '王芳', doctorName: '赵医生', pharmacistName: '周药师', auditResult: 2, auditRemark: '用药剂量超标，建议调整', auditDuration: 120, auditTime: '2025-03-01 12:00:00' },
      { auditNo: 'AUD20250302001', prescriptionNo: 'RX20250302001', patientName: '刘伟', doctorName: '李医生', pharmacistName: '吴药师', auditResult: 1, auditRemark: '审核通过', auditDuration: 30, auditTime: '2025-03-02 15:00:00' },
    ]
    total.value = 3
  } finally {
    loading.value = false
  }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const handleDetail = (row: any) => { console.log('查看审核详情:', row.auditNo) }

onMounted(() => { getList() })
</script>
