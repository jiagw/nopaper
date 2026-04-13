<template>
  <div class="inspection-form">
    <h1 class="form-title">{{ schema.title }}</h1>

    <div v-if="loading" class="state">加载中…</div>
    <div v-else-if="error" class="state error">{{ error }}</div>

    <template v-else>
      <div class="header-bar">
        <div
          v-for="field in schema.header"
          :key="field.key"
          class="header-field"
        >
          <span class="header-label">{{ field.label }}：</span>
          <input
            v-if="field.inputType !== 'date'"
            v-model="headerValues[field.key]"
            class="header-input"
            type="text"
            :placeholder="field.placeholder || ''"
          >
          <input
            v-else
            v-model="headerValues[field.key]"
            class="header-input"
            type="date"
          >
        </div>
      </div>

      <h2 class="section-title">{{ schema.sectionTitle }}</h2>

      <div class="table-wrap">
        <table class="sheet">
          <thead>
            <tr>
              <th class="col-item">检查项目</th>
              <th class="col-points">检查要点</th>
              <th class="col-desc">原则性问题说明</th>
              <th class="col-remarks">备注</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in schema.rows" :key="row.rowId">
              <td
                v-if="row.showItemCell"
                class="cell-item"
                :rowspan="row.itemRowspan"
              >
                {{ row.itemLabel }}
              </td>
              <td class="cell-points">{{ row.pointsLabel }}</td>
              <td class="cell-desc">
                <div v-if="row.remarksOnly && !row.options.length" class="desc-empty">
                  （无选项，请在备注中说明）
                </div>
                <ul v-else class="option-list">
                  <li
                    v-for="opt in row.options"
                    :key="opt.optionId"
                    class="option-row"
                  >
                    <label class="check-label">
                      <input
                        v-model="schema.answers[opt.optionId]"
                        type="checkbox"
                      >
                      <span>{{ opt.label }}</span>
                    </label>
                  </li>
                </ul>
              </td>
              <td class="cell-remarks">
                <textarea
                  v-model="schema.answers[`${row.rowId}_remarks`]"
                  class="remarks"
                  rows="3"
                  placeholder="备注"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="actions">
        <button
          type="button"
          class="btn btn-preview"
          :disabled="wordBusy"
          @click="openWordPreview"
        >
          {{ previewingWord ? '正在生成预览…' : 'Word 预览' }}
        </button>
        <button
          type="button"
          class="btn btn-secondary"
          :disabled="wordBusy"
          @click="exportWord"
        >
          {{ exportingWord ? '正在生成 Word…' : '导出 Word' }}
        </button>
        <button type="button" class="btn" @click="exportJson">
          导出当前填写（控制台 JSON）
        </button>
      </div>
    </template>

    <div
      v-if="wordPreviewVisible"
      class="word-preview-backdrop"
      @click.self="closeWordPreview"
    >
      <div class="word-preview-dialog" role="dialog" aria-modal="true">
        <div class="word-preview-toolbar">
          <span class="word-preview-title">Word 预览</span>
          <button
            type="button"
            class="word-preview-close"
            @click="closeWordPreview"
          >
            关闭
          </button>
        </div>
        <div class="word-preview-scroll">
          <div
            ref="wordPreviewHost"
            class="word-preview-host"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { fetchInspectionFormMock } from '../mock/inspectionForm'

export default {
  name: 'InspectionScoreForm',
  computed: {
    wordBusy() {
      return this.exportingWord || this.previewingWord
    },
  },
  data() {
    return {
      wordPreviewVisible: false,
      previewingWord: false,
      exportingWord: false,
      loading: true,
      error: null,
      schema: {
        title: '',
        header: [],
        sectionTitle: '',
        rows: [],
        answers: {},
      },
      headerValues: {},
    }
  },
  created() {
    this.load()
  },
  methods: {
    async load() {
      this.loading = true
      this.error = null
      try {
        const data = await fetchInspectionFormMock()
        this.schema = data
        this.headerValues = {}
        data.header.forEach((f) => {
          this.$set(this.headerValues, f.key, f.value != null ? f.value : '')
        })
      } catch (e) {
        this.error = e.message || '加载失败'
      } finally {
        this.loading = false
      }
    },
    closeWordPreview() {
      this.wordPreviewVisible = false
      this.$nextTick(() => {
        const el = this.$refs.wordPreviewHost
        if (el) {
          el.innerHTML = ''
        }
      })
    },
    async openWordPreview() {
      if (this.wordBusy) return
      this.previewingWord = true
      this.wordPreviewVisible = true
      await this.$nextTick()
      const host = this.$refs.wordPreviewHost
      if (!host) {
        this.previewingWord = false
        return
      }
      host.innerHTML = ''
      try {
        const [{ buildInspectionFormDocxBlob }, { renderAsync }] = await Promise.all([
          import(/* webpackChunkName: "export-word" */ '../utils/exportInspectionWord'),
          import(/* webpackChunkName: "docx-preview" */ 'docx-preview'),
        ])
        const blob = await buildInspectionFormDocxBlob({
          schema: this.schema,
          headerValues: this.headerValues,
        })
        await renderAsync(blob, host, undefined, {
          inWrapper: true,
          breakPages: true,
          ignoreWidth: false,
        })
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(e)
        alert(e.message || 'Word 预览失败')
        this.closeWordPreview()
      } finally {
        this.previewingWord = false
      }
    },
    async exportWord() {
      if (this.exportingWord) return
      this.exportingWord = true
      try {
        const { exportInspectionFormWord } = await import(
          /* webpackChunkName: "export-word" */ '../utils/exportInspectionWord'
        )
        await exportInspectionFormWord({
          schema: this.schema,
          headerValues: this.headerValues,
        })
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(e)
        alert(e.message || '导出 Word 失败')
      } finally {
        this.exportingWord = false
      }
    },
    exportJson() {
      const payload = {
        header: this.headerValues,
        answers: { ...this.schema.answers },
      }
      // eslint-disable-next-line no-console
      console.log(JSON.stringify(payload, null, 2))
      alert('已在浏览器控制台输出 JSON（F12 → Console）')
    },
  },
}
</script>

<style scoped>
.inspection-form {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 16px 48px;
  text-align: left;
  color: #1a1a1a;
  font-size: 14px;
  line-height: 1.5;
}

.form-title {
  font-size: 20px;
  font-weight: 700;
  text-align: center;
  margin: 0 0 20px;
  line-height: 1.4;
}

.state {
  text-align: center;
  padding: 40px;
  color: #666;
}

.state.error {
  color: #c0392b;
}

.header-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 32px;
  margin-bottom: 20px;
  padding: 12px 16px;
  background: #f7f8fa;
  border: 1px solid #e2e4e8;
  border-radius: 4px;
}

.header-field {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 200px;
}

.header-label {
  white-space: nowrap;
  font-weight: 600;
}

.header-input {
  flex: 1;
  min-width: 160px;
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 12px;
  padding: 8px 12px;
  background: #eef2f7;
  border-left: 4px solid #2c5aa0;
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid #333;
}

.sheet {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  background: #fff;
}

.sheet th,
.sheet td {
  border: 1px solid #333;
  padding: 10px 12px;
  vertical-align: top;
}

.sheet thead th {
  background: #e8ecf1;
  font-weight: 700;
  text-align: center;
}

.col-item {
  width: 18%;
}

.col-points {
  width: 22%;
}

.col-desc {
  width: 40%;
}

.col-remarks {
  width: 20%;
}

.cell-item {
  font-weight: 600;
  background: #fafbfc;
}

.cell-points {
  text-align: left;
}

.desc-empty {
  color: #888;
  font-size: 13px;
}

.option-list {
  margin: 0;
  padding-left: 0;
  list-style: none;
}

.option-row {
  margin-bottom: 8px;
}

.option-row:last-child {
  margin-bottom: 0;
}

.check-label {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
}

.check-label input {
  margin-top: 3px;
  flex-shrink: 0;
}

.remarks {
  width: 100%;
  min-height: 72px;
  padding: 8px;
  border: 1px solid #bbb;
  border-radius: 4px;
  resize: vertical;
  font-size: 13px;
  font-family: inherit;
  box-sizing: border-box;
}

.actions {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.btn {
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  background: #2c5aa0;
  color: #fff;
  border: none;
  border-radius: 4px;
}

.btn:hover:not(:disabled) {
  background: #244a85;
}

.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-secondary {
  background: #1a6b4a;
}

.btn-secondary:hover:not(:disabled) {
  background: #145a3e;
}

.btn-preview {
  background: #5c4b8a;
}

.btn-preview:hover:not(:disabled) {
  background: #4a3d70;
}

.word-preview-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
}

.word-preview-dialog {
  display: flex;
  flex-direction: column;
  width: min(960px, 100%);
  max-height: min(90vh, 900px);
  background: #e8eaed;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

.word-preview-toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #2c3e50;
  color: #fff;
}

.word-preview-title {
  font-weight: 600;
  font-size: 15px;
}

.word-preview-close {
  padding: 6px 14px;
  font-size: 14px;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 4px;
}

.word-preview-close:hover {
  background: rgba(255, 255, 255, 0.25);
}

.word-preview-scroll {
  flex: 1;
  overflow: auto;
  padding: 16px;
  min-height: 200px;
}

.word-preview-host {
  min-height: 120px;
}

.word-preview-host >>> .docx-wrapper {
  background: #fff;
  padding: 28px 32px 40px;
  box-sizing: border-box;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.word-preview-host >>> .docx-wrapper section.docx {
  font-family: 'Microsoft YaHei', 'SimSun', serif;
}

@media print {
  .word-preview-backdrop {
    display: none !important;
  }

  .actions {
    display: none;
  }

  .header-bar {
    background: #fff;
  }
}
</style>
