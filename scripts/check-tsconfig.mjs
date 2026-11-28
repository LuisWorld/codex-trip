/**
 * 复现编辑器里 tsconfig.json 上的提示：用 TS 的编译选项诊断 API 读取配置级问题。
 * 用法：node scripts/check-tsconfig.mjs
 */
import ts from 'typescript'
import { resolve } from 'node:path'

const configPath = resolve('tsconfig.json')

const parsed = ts.getParsedCommandLineOfConfigFile(configPath, {}, {
  ...ts.sys,
  onUnRecoverableConfigFileDiagnostic(d) {
    console.log('配置解析错误:', ts.flattenDiagnosticMessageText(d.messageText, '\n'))
  },
})

// 用 LanguageService 复现编辑器（VS Code / Volar）拿到的配置级诊断
const host = {
  getCompilationSettings: () => parsed?.options ?? {},
  getScriptFileNames: () => parsed?.fileNames ?? [],
  getScriptVersion: () => '1',
  getScriptSnapshot: (fileName) => {
    const content = ts.sys.readFile(fileName)
    return content === undefined ? undefined : ts.ScriptSnapshot.fromString(content)
  },
  getCurrentDirectory: () => process.cwd(),
  getDefaultLibFileName: (options) => ts.getDefaultLibFilePath(options),
  fileExists: ts.sys.fileExists,
  readFile: ts.sys.readFile,
  readDirectory: ts.sys.readDirectory,
  directoryExists: ts.sys.directoryExists,
  getDirectories: ts.sys.getDirectories,
}

const service = ts.createLanguageService(host, ts.createDocumentRegistry())

const diagnostics = [
  ...(parsed?.errors ?? []),
  ...service.getCompilerOptionsDiagnostics(),
]

if (!diagnostics.length) {
  console.log('配置级诊断：没有问题')
} else {
  for (const d of diagnostics) {
    const pos =
      d.file && d.start !== undefined
        ? ts.getLineAndCharacterOfPosition(d.file, d.start)
        : null
    const where = pos ? `第 ${pos.line + 1} 行 第 ${pos.character + 1} 列` : '整体配置'
    console.log(
      `[${d.code}] ${where} ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`,
    )
  }
}

// 逐项列出被标记为 deprecated 的编译选项
const optionNames = Object.keys(parsed?.options ?? {})
for (const name of optionNames) {
  const option = ts.optionDeclarations?.find?.((d) => d.name === name)
  if (option?.deprecated) {
    console.log(`[deprecated] compilerOptions.${name}: ${option.deprecationMessage ?? ''}`)
  }
}
