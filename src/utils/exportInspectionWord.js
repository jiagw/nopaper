import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalMergeType,
  WidthType,
} from 'docx'
import { saveAs } from 'file-saver'

const FONT = { eastAsia: '宋体', ascii: 'Times New Roman' }
const PT12 = 24

function run(text, opts = {}) {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size ?? PT12,
    bold: opts.bold,
    color: opts.color,
  })
}

function headerParagraph(text) {
  return new Paragraph({
    children: [run(text)],
    spacing: { after: 120 },
  })
}

function buildHeaderRows(schema, headerValues) {
  const lines = schema.header.map((f) => {
    const v = headerValues[f.key] != null ? String(headerValues[f.key]) : ''
    return `${f.label}：${v}`
  })
  return lines.map((line) => headerParagraph(line))
}

function cellParagraphs(children) {
  return new TableCell({
    children,
    margins: { top: 120, bottom: 120, left: 120, right: 120 },
  })
}

function buildItemCell(row) {
  const opts = {
    children: [
      new Paragraph({
        children: [run(row.itemLabel, { bold: true })],
      }),
    ],
    margins: { top: 120, bottom: 120, left: 120, right: 120 },
  }
  if (row.itemRowspan > 1) {
    opts.verticalMerge = VerticalMergeType.RESTART
  }
  return new TableCell(opts)
}

function buildItemCellContinue() {
  return new TableCell({
    children: [new Paragraph({ children: [run(' ')] })],
    verticalMerge: VerticalMergeType.CONTINUE,
    margins: { top: 120, bottom: 120, left: 120, right: 120 },
  })
}

function buildDescParagraphs(row, answers) {
  if (row.remarksOnly && !row.options.length) {
    return [
      new Paragraph({
        children: [run('（无选项，请在备注中说明）', { color: '666666' })],
      }),
    ]
  }
  return row.options.map(
    (opt) =>
      new Paragraph({
        spacing: { after: 80 },
        children: [
          run(`${answers[opt.optionId] ? '☑' : '□'} ${opt.label}`),
        ],
      }),
  )
}

function buildTable(schema, answers) {
  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      cellParagraphs([
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [run('检查项目', { bold: true })],
        }),
      ]),
      cellParagraphs([
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [run('检查要点', { bold: true })],
        }),
      ]),
      cellParagraphs([
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [run('原则性问题说明', { bold: true })],
        }),
      ]),
      cellParagraphs([
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [run('备注', { bold: true })],
        }),
      ]),
    ],
  })

  const dataRows = schema.rows.map((row) => {
    const itemCell = row.showItemCell ? buildItemCell(row) : buildItemCellContinue()
    const pointsCell = cellParagraphs([
      new Paragraph({ children: [run(row.pointsLabel)] }),
    ])
    const descCell = cellParagraphs(buildDescParagraphs(row, answers))
    const remarks = answers[`${row.rowId}_remarks`] != null
      ? String(answers[`${row.rowId}_remarks`])
      : ''
    const remarksCell = cellParagraphs([
      new Paragraph({ children: [run(remarks)] }),
    ])
    return new TableRow({
      children: [itemCell, pointsCell, descCell, remarksCell],
    })
  })

  const border = {
    style: BorderStyle.SINGLE,
    size: 4,
    color: '000000',
  }

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    columnWidths: [2200, 2600, 4200, 2200],
    layout: TableLayoutType.FIXED,
    borders: {
      top: border,
      bottom: border,
      left: border,
      right: border,
      insideHorizontal: border,
      insideVertical: border,
    },
    rows: [headerRow, ...dataRows],
  })
}

/**
 * 根据当前表单数据生成与导出文件一致的 .docx Blob（可用于下载或浏览器预览）
 * @param {{ schema: object, headerValues: object }} payload
 * @returns {Promise<Blob>}
 */
export async function buildInspectionFormDocxBlob({ schema, headerValues }) {
  const answers = schema.answers || {}

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            heading: HeadingLevel.TITLE,
            spacing: { after: 240 },
            children: [run(schema.title, { bold: true, size: 28 })],
          }),
          ...buildHeaderRows(schema, headerValues),
          new Paragraph({
            spacing: { before: 120, after: 200 },
            children: [run(schema.sectionTitle, { bold: true })],
          }),
          buildTable(schema, answers),
        ],
      },
    ],
  })

  return Packer.toBlob(doc)
}

/**
 * 根据当前表单数据生成 Word 并触发下载
 * @param {{ schema: object, headerValues: object }} payload
 */
export async function exportInspectionFormWord({ schema, headerValues }) {
  const blob = await buildInspectionFormDocxBlob({ schema, headerValues })
  const stamp = new Date().toISOString().slice(0, 10)
  saveAs(blob, `水质检查评分表_${stamp}.docx`)
}
