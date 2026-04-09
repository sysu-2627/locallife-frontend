<template>
  <div class="shop-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>商铺列表</span>
          <el-button type="primary" @click="handleAdd">新增商铺</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="queryForm" class="search-form">
        <el-form-item label="商铺名称">
          <el-input v-model="queryForm.name" placeholder="请输入商铺名称" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="queryForm.typeId" placeholder="请选择分类" clearable>
            <el-option v-for="type in shopTypes" :key="type.id" :label="type.name" :value="type.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="商铺名称" min-width="150">
          <template #default="{ row }">
            <div class="shop-info">
              <el-image
                v-if="row.images"
                :src="getImageUrl(row.images.split(',')[0])"
                fit="cover"
                class="shop-image"
              />
              <span>{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="typeId" label="分类" width="100">
          <template #default="{ row }">
            {{ getTypeName(row.typeId) }}
          </template>
        </el-table-column>
        <el-table-column prop="area" label="商圈" width="120" />
        <el-table-column prop="address" label="地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="avgPrice" label="均价" width="80">
          <template #default="{ row }">
            ¥{{ row.avgPrice || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="score" label="评分" width="80" align="center">
          <template #default="{ row }">
            {{ row.score ? (row.score / 10).toFixed(1) : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑商铺' : '新增商铺'" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="商铺名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入商铺名称" />
        </el-form-item>
        <el-form-item label="分类" prop="typeId">
          <el-select v-model="formData.typeId" placeholder="请选择分类">
            <el-option v-for="type in shopTypes" :key="type.id" :label="type.name" :value="type.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="图片" prop="images">
          <el-input v-model="formData.images" placeholder="请输入图片URL，多个用逗号分隔" />
        </el-form-item>
        <el-form-item label="商圈" prop="area">
          <el-input v-model="formData.area" placeholder="请输入商圈" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="formData.address" placeholder="请输入详细地址" />
        </el-form-item>
        <el-form-item label="经度" prop="x">
          <el-input-number v-model="formData.x" :precision="6" :step="0.000001" />
        </el-form-item>
        <el-form-item label="纬度" prop="y">
          <el-input-number v-model="formData.y" :precision="6" :step="0.000001" />
        </el-form-item>
        <el-form-item label="均价" prop="avgPrice">
          <el-input-number v-model="formData.avgPrice" :min="0" />
        </el-form-item>
        <el-form-item label="营业时间" prop="openHours">
          <el-input v-model="formData.openHours" placeholder="如：10:00-22:00" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { queryShopList, queryShopById, saveShop, updateShop, deleteShop } from '@/api/admin'
import { shopTypeApi } from '@/api/shopType'
import { getImageUrl } from '@/utils'

const queryForm = reactive({
  name: '',
  typeId: null
})

const tableData = ref([])
const loading = ref(false)
const shopTypes = ref([])
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const formData = reactive({
  id: null,
  name: '',
  typeId: null,
  images: '',
  area: '',
  address: '',
  x: 0,
  y: 0,
  avgPrice: 0,
  openHours: ''
})

const formRules = {
  name: [{ required: true, message: '请输入商铺名称', trigger: 'blur' }],
  typeId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  address: [{ required: true, message: '请输入地址', trigger: 'blur' }]
}

const formatDate = (date) => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleString()
}

const getTypeName = (typeId) => {
  const type = shopTypes.value.find(t => t.id === typeId)
  return type ? type.name : '-'
}

const loadShopTypes = async () => {
  try {
    const res = await shopTypeApi.getTypeList()
    if (res.success) {
      shopTypes.value = res.data
    }
  } catch (e) {
    console.error('加载分类失败', e)
  }
}

const loadData = async () => {
  loading.value = true
  try {
    const params = {
      current: pagination.current,
      size: pagination.size,
      ...queryForm
    }
    const res = await queryShopList(params)
    if (res.success) {
      tableData.value = res.data.records || []
      pagination.total = res.data.total || 0
    }
  } catch (e) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.current = 1
  loadData()
}

const handleReset = () => {
  queryForm.name = ''
  queryForm.typeId = null
  handleSearch()
}

const handleSizeChange = (val) => {
  pagination.size = val
  loadData()
}

const handleCurrentChange = (val) => {
  pagination.current = val
  loadData()
}

const handleAdd = () => {
  isEdit.value = false
  Object.keys(formData).forEach(key => {
    if (key === 'x' || key === 'y') {
      formData[key] = 0
    } else if (key === 'avgPrice') {
      formData[key] = 0
    } else if (key === 'typeId') {
      formData[key] = null
    } else {
      formData[key] = ''
    }
  })
  dialogVisible.value = true
}

const handleEdit = async (row) => {
  isEdit.value = true
  try {
    const res = await queryShopById(row.id)
    if (res.success) {
      Object.assign(formData, res.data)
      dialogVisible.value = true
    }
  } catch (e) {
    ElMessage.error('加载商铺详情失败')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        let res
        if (isEdit.value) {
          res = await updateShop(formData)
        } else {
          res = await saveShop(formData)
        }
        if (res.success) {
          ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
          dialogVisible.value = false
          loadData()
        } else {
          ElMessage.error(res.errorMsg || '操作失败')
        }
      } catch (e) {
        ElMessage.error('操作失败')
      }
    }
  })
}

const handleDelete = async (row) => {
  await ElMessageBox.confirm(`确定要删除商铺"${row.name}"吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })

  try {
    const res = await deleteShop(row.id)
    if (res.success) {
      ElMessage.success('删除成功')
      loadData()
    } else {
      ElMessage.error(res.errorMsg || '删除失败')
    }
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  loadShopTypes()
  loadData()
})
</script>

<style scoped lang="scss">
.shop-manage {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .search-form {
    margin-bottom: 20px;
  }

  .shop-info {
    display: flex;
    align-items: center;
    gap: 8px;

    .shop-image {
      width: 40px;
      height: 40px;
      border-radius: 4px;
    }
  }

  .pagination-wrapper {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
