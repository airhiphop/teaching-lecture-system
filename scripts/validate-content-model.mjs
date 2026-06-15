import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const dataRoot = path.join(root, 'data')
const targets = process.argv.slice(2)

const allowed = {
  pageLayouts: new Set(['stack', 'two-column', 'grid', 'focus', 'board']),
  pageSlots: new Set(['main', 'left', 'right', 'top', 'bottom', 'aside']),
  align: new Set(['left', 'center', 'right']),
  valign: new Set(['top', 'center', 'bottom']),
  blockTypes: new Set(['text', 'definition', 'theorem', 'property', 'corollary', 'example', 'practice', 'tip', 'warning', 'note', 'summary']),
  attachmentTypes: new Set(['proof', 'answer', 'explanation', 'reference']),
  rowLayouts: new Set(['stack', 'inline', 'two-column', 'grid']),
  gap: new Set(['compact', 'normal', 'loose']),
  nodeTypes: new Set(['text', 'choices', 'table', 'image', 'parts', 'space', 'group']),
  choiceColumns: new Set(['auto', 1, 2, 4]),
  partColumns: new Set([1, 2, 4]),
  partLabelStyles: new Set(['(1)', '1.', 'a.', 'i.', 'I.']),
}

const problems = []

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function report(file, message) {
  problems.push(`${path.relative(root, file)}: ${message}`)
}

function listJsonFiles(inputPath) {
  const stat = fs.statSync(inputPath)
  if (stat.isFile()) return inputPath.endsWith('.json') ? [inputPath] : []

  return fs.readdirSync(inputPath).flatMap((name) => listJsonFiles(path.join(inputPath, name)))
}

function checkRows(rows, file, base) {
  if (!Array.isArray(rows)) {
    report(file, `${base} must be row[]`)
    return
  }

  rows.forEach((row, index) => {
    const rowPath = `${base}[${index}]`
    if (!row || typeof row !== 'object') {
      report(file, `${rowPath} must be object`)
      return
    }

    if (row.type !== 'row') report(file, `${rowPath}.type must be row`)
    if (row.layout !== undefined && !allowed.rowLayouts.has(row.layout)) report(file, `${rowPath}.layout invalid`)
    if (row.gap !== undefined && !allowed.gap.has(row.gap)) report(file, `${rowPath}.gap invalid`)
    if (row.columns !== undefined && !Array.isArray(row.columns)) report(file, `${rowPath}.columns must be string[]`)
    if (!Array.isArray(row.items)) {
      report(file, `${rowPath}.items must be array`)
      return
    }

    if (!row.items.length) report(file, `${rowPath}.items is empty`)
    row.items.forEach((item, itemIndex) => checkNode(item, file, `${rowPath}.items[${itemIndex}]`))
  })
}

function checkNode(node, file, base) {
  if (!node || typeof node !== 'object') {
    report(file, `${base} must be object`)
    return
  }

  if (!allowed.nodeTypes.has(node.type)) {
    report(file, `${base}.type invalid: ${node.type}`)
    return
  }

  if (node.type === 'text' && !(typeof node.text === 'string' || Array.isArray(node.text))) {
    report(file, `${base}.text must be string or string[]`)
  }

  if (node.type === 'choices') {
    if (!allowed.choiceColumns.has(node.columns ?? 'auto')) report(file, `${base}.columns invalid`)
    if (!Array.isArray(node.items)) {
      report(file, `${base}.items must be array`)
      return
    }

    node.items.forEach((choice, index) => {
      if (!choice || typeof choice !== 'object') {
        report(file, `${base}.items[${index}] must be object`)
        return
      }
      if (!hasText(choice.label)) report(file, `${base}.items[${index}].label missing`)
      if (typeof choice.text !== 'string') report(file, `${base}.items[${index}].text must be string`)
    })
  }

  if (node.type === 'image') {
    if (!hasText(node.src)) report(file, `${base}.src missing`)
    if (node.caption !== undefined && !(node.caption === false || typeof node.caption === 'string')) {
      report(file, `${base}.caption invalid`)
    }
  }

  if (node.type === 'parts') {
    if (!allowed.partColumns.has(node.columns ?? 1)) report(file, `${base}.columns invalid`)
    if (!allowed.partLabelStyles.has(node.labelStyle ?? '(1)')) report(file, `${base}.labelStyle invalid`)
    if (!Array.isArray(node.items)) {
      report(file, `${base}.items must be array`)
      return
    }

    node.items.forEach((part, index) => {
      if (!part || typeof part !== 'object') {
        report(file, `${base}.items[${index}] must be object`)
        return
      }
      if (!hasText(part.id)) report(file, `${base}.items[${index}].id missing`)
      if (!hasText(part.label)) report(file, `${base}.items[${index}].label missing`)
      checkRows(part.children, file, `${base}.items[${index}].children`)
    })
  }

  if (node.type === 'group') checkRows(node.children, file, `${base}.children`)

  if (node.type === 'table') {
    const table = node.table
    if (!table || typeof table !== 'object') {
      report(file, `${base}.table must be object`)
      return
    }

    if (!Array.isArray(table.columns)) report(file, `${base}.table.columns must be array`)
    if (!Array.isArray(table.rows)) report(file, `${base}.table.rows must be array`)
    if (!Array.isArray(table.cells)) report(file, `${base}.table.cells must be array`)

    const columns = Array.isArray(table.columns) ? table.columns : []
    const rows = Array.isArray(table.rows) ? table.rows : []
    const cells = Array.isArray(table.cells) ? table.cells : []
    const columnIds = new Set(columns.map((column) => column?.id))
    const rowIds = new Set(rows.map((row) => row?.id))

    columns.forEach((column, index) => {
      if (!column || typeof column !== 'object' || !hasText(column.id)) report(file, `${base}.table.columns[${index}].id missing`)
    })
    rows.forEach((row, index) => {
      if (!row || typeof row !== 'object' || !hasText(row.id)) report(file, `${base}.table.rows[${index}].id missing`)
    })
    cells.forEach((cell, index) => {
      if (!cell || typeof cell !== 'object') {
        report(file, `${base}.table.cells[${index}] must be object`)
        return
      }
      if (!hasText(cell.id)) report(file, `${base}.table.cells[${index}].id missing`)
      if (!rowIds.has(cell.row)) report(file, `${base}.table.cells[${index}].row missing target`)
      if (!columnIds.has(cell.column)) report(file, `${base}.table.cells[${index}].column missing target`)
      checkRows(cell.children, file, `${base}.table.cells[${index}].children`)
    })
  }
}

function validateContentFile(file) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))

  for (const key of ['id', 'title', 'subtitle', 'courseId', 'volumeId', 'type', 'version']) {
    if (!data.meta || data.meta[key] === undefined || data.meta[key] === '') report(file, `meta.${key} missing`)
  }

  if (!Array.isArray(data.pages)) report(file, 'pages must be array')
  if (!Array.isArray(data.unifiedBlocks)) report(file, 'unifiedBlocks must be array')

  const blockIds = new Set()
  const blocks = Array.isArray(data.unifiedBlocks) ? data.unifiedBlocks : []
  blocks.forEach((block, index) => {
    const blockPath = `unifiedBlocks[${index}]`
    if (!hasText(block?.id)) report(file, `${blockPath}.id missing`)
    else if (blockIds.has(block.id)) report(file, `${blockPath}.id duplicate`)
    else blockIds.add(block.id)

    if (!allowed.blockTypes.has(block?.type)) report(file, `${blockPath}.type invalid`)
    checkRows(block?.children, file, `${blockPath}.children`)

    if (block?.attachments !== undefined) {
      if (!Array.isArray(block.attachments)) {
        report(file, `${blockPath}.attachments must be array`)
      } else {
        block.attachments.forEach((attachment, attachmentIndex) => {
          const attachmentPath = `${blockPath}.attachments[${attachmentIndex}]`
          if (!hasText(attachment?.id)) report(file, `${attachmentPath}.id missing`)
          if (!allowed.attachmentTypes.has(attachment?.type)) report(file, `${attachmentPath}.type invalid`)
          checkRows(attachment?.children, file, `${attachmentPath}.children`)
        })
      }
    }
  })

  const pages = Array.isArray(data.pages) ? data.pages : []
  pages.forEach((page, index) => {
    const pagePath = `pages[${index}]`
    if (!hasText(page?.id)) report(file, `${pagePath}.id missing`)
    if (!allowed.pageLayouts.has(page?.layout)) report(file, `${pagePath}.layout invalid`)
    if (page?.align !== undefined && !allowed.align.has(page.align)) report(file, `${pagePath}.align invalid`)
    if (page?.valign !== undefined && !allowed.valign.has(page.valign)) report(file, `${pagePath}.valign invalid`)
    if (!Array.isArray(page?.items)) {
      report(file, `${pagePath}.items must be array`)
      return
    }

    page.items.forEach((item, itemIndex) => {
      if (!blockIds.has(item?.blockId)) report(file, `${pagePath}.items[${itemIndex}].blockId missing target`)
      if (item?.slot !== undefined && !allowed.pageSlots.has(item.slot)) report(file, `${pagePath}.items[${itemIndex}].slot invalid`)
      if (!Number.isInteger(item?.order)) report(file, `${pagePath}.items[${itemIndex}].order invalid`)
    })
  })
}

const files = (targets.length ? targets : [path.join(dataRoot, 'high-school-math', 'g10a')])
  .map((target) => path.resolve(root, target))
  .flatMap(listJsonFiles)
  .filter((file) => !file.endsWith('catalog.json'))

files.forEach(validateContentFile)

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}

console.log(`content model validation passed (${files.length} files)`)
