import { ESLint, Linter } from "eslint";
import { Parser } from "htmlparser2";

export type FileType = "js" | "ts" | "jsx" | "tsx" | "vue" | "html";

export const FILE_TYPES: FileType[] = ["js", "jsx", "ts", "tsx", "vue", "html"];

export interface CheckResult {
  line: number;
  column: number;
  message: string;
  ruleId: string | null;
}

export class CodeChecker {
  private buildLineIndex(source: string): number[] {
    const lineStarts: number[] = [0];
    for (let i = 0; i < source.length; i++) {
      if (source[i] === "\n") lineStarts.push(i + 1);
    }
    return lineStarts;
  }

  private indexToLineColumn(
    lineStarts: number[],
    index: number
  ): {
    line: number;
    column: number;
  } {
    // index is 0-based; output is 1-based line/column.
    let lo = 0;
    let hi = lineStarts.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (lineStarts[mid] <= index) lo = mid + 1;
      else hi = mid - 1;
    }
    const lineIndex = Math.max(0, hi);
    const lineStart = lineStarts[lineIndex];
    return { line: lineIndex + 1, column: index - lineStart + 1 };
  }

  private async lintScript(
    code: string,
    fileType: FileType,
    offsetLine: number,
    offsetColumn: number
  ): Promise<CheckResult[]> {
    const config = await this.getEslintConfig(fileType);
    const eslint = new ESLint({ useEslintrc: false, baseConfig: config });
    const results = await eslint.lintText(code, {
      filePath: `temp.${fileType}`,
    });

    const issues: CheckResult[] = [];
    if (results && results.length > 0) {
      results[0].messages.forEach((msg) => {
        const isSyntaxError =
          !msg.ruleId && (msg.fatal || msg.message.includes("Parsing error"));

        if (
          isSyntaxError ||
          (msg.ruleId &&
            (msg.ruleId.includes("no-unused-vars") ||
              msg.ruleId === "no-undef" ||
              msg.ruleId.includes("no-undef")))
        ) {
          const line = offsetLine + msg.line - 1;
          const column =
            msg.line === 1 ? offsetColumn + msg.column - 1 : msg.column;
          issues.push({
            line,
            column,
            message: msg.message,
            ruleId: msg.ruleId,
          });
        }
      });
    }
    return issues;
  }

  private async getEslintConfig(fileType: FileType): Promise<Linter.Config> {
    const baseConfig: Linter.Config = {
      root: true,
      env: {
        browser: true,
        node: true,
        es2021: true,
      },
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
      },
      rules: {},
    };

    if (fileType === "ts" || fileType === "tsx") {
      baseConfig.parser = "@typescript-eslint/parser";
      baseConfig.parserOptions = {
        ...baseConfig.parserOptions,
        jsxPragma: null, // Try to disable implicit React usage in JSX
      };
      baseConfig.plugins = ["@typescript-eslint"];
      baseConfig.rules = {
        "no-unused-vars": "off",
        "no-undef": "error",
        "@typescript-eslint/no-unused-vars": [
          "error",
          { vars: "all", args: "after-used", ignoreRestSiblings: false },
        ],
      };

      if (fileType === "tsx") {
        baseConfig.parserOptions = {
          ...baseConfig.parserOptions,
          ecmaFeatures: {
            jsx: true,
          },
        };
        baseConfig.plugins = ["@typescript-eslint", "react"];
        baseConfig.rules = {
          ...baseConfig.rules,
          // Mark variables/components used in JSX as "used".
          // Without this, imports like `StrictMode` / `App` used only as JSX tags
          // are incorrectly flagged as unused.
          "react/jsx-uses-vars": "error",
        };
      }
    } else if (fileType === "vue") {
      baseConfig.parser = "vue-eslint-parser";
      baseConfig.parserOptions = {
        ...baseConfig.parserOptions,
        parser: "@typescript-eslint/parser",
        extraFileExtensions: [".vue"],
      };
      baseConfig.plugins = ["vue", "@typescript-eslint"];
      // Define globals for Vue 3 auto-imports and compiler macros
      baseConfig.globals = {
        defineProps: "readonly",
        defineEmits: "readonly",
        defineExpose: "readonly",
        withDefaults: "readonly",
        // Composition API
        ref: "readonly",
        reactive: "readonly",
        computed: "readonly",
        watch: "readonly",
        watchEffect: "readonly",
        shallowRef: "readonly",
        triggerRef: "readonly",
        customRef: "readonly",
        toRef: "readonly",
        toRefs: "readonly",
        readonly: "readonly",
        inject: "readonly",
        provide: "readonly",
        onMounted: "readonly",
        onUnmounted: "readonly",
        onUpdated: "readonly",
        onBeforeMount: "readonly",
        onBeforeUnmount: "readonly",
        onBeforeUpdate: "readonly",
        onActivated: "readonly",
        onDeactivated: "readonly",
        onErrorCaptured: "readonly",
        markRaw: "readonly",
        nextTick: "readonly",
      };
      // Removed extends to avoid polluting results with style errors
      baseConfig.rules = {
        "no-unused-vars": "off",
        "no-undef": "error",
        "@typescript-eslint/no-unused-vars": [
          "error",
          { vars: "all", args: "after-used", ignoreRestSiblings: false },
        ],
        "vue/no-unused-vars": "error",
      };
    } else {
      // js, jsx
      baseConfig.rules = {
        "no-unused-vars": [
          "error",
          { vars: "all", args: "after-used", ignoreRestSiblings: false },
        ],
        "no-undef": "error",
      };
      if (fileType === "jsx") {
        baseConfig.parserOptions = {
          ...baseConfig.parserOptions,
          ecmaFeatures: {
            jsx: true,
          },
        };

        baseConfig.plugins = ["react"];
        baseConfig.rules = {
          ...baseConfig.rules,
          "react/jsx-uses-vars": "error",
        };
      }
    }

    return baseConfig;
  }

  private async checkHtml(code: string): Promise<CheckResult[]> {
    const issues: CheckResult[] = [];
    const lineStarts = this.buildLineIndex(code);

    const VOID_ELEMENTS = new Set([
      "area",
      "base",
      "br",
      "col",
      "embed",
      "hr",
      "img",
      "input",
      "link",
      "meta",
      "param",
      "source",
      "track",
      "wbr",
    ]);

    const stack: { tag: string; index: number }[] = [];

    const scriptBlocks: { code: string; startIndex: number }[] = [];

    let inScript = false;
    let scriptStartIndex = 0;
    let scriptHasSrc = false;
    let scriptBuffer = "";

    const parser = new Parser(
      {
        onopentag: (name: string, attribs: Record<string, string>) => {
          const tag = name.toLowerCase();
          const tagIndex = Math.max(0, parser.startIndex ?? 0);

          if (tag === "script") {
            inScript = true;
            scriptHasSrc =
              typeof attribs.src === "string" && attribs.src.length > 0;
            scriptBuffer = "";
            // script content starts right after the start tag
            scriptStartIndex = (parser.endIndex ?? tagIndex) + 1;
            return;
          }

          if (VOID_ELEMENTS.has(tag)) return;
          stack.push({ tag, index: tagIndex });
        },
        ontext: (text: string) => {
          if (!inScript || scriptHasSrc) return;
          scriptBuffer += text;
        },
        onclosetag: (name: string) => {
          const tag = name.toLowerCase();
          const closeIndex = Math.max(0, parser.startIndex ?? 0);

          if (tag === "script") {
            inScript = false;
            if (!scriptHasSrc && scriptBuffer.trim().length > 0)
              scriptBlocks.push({
                code: scriptBuffer,
                startIndex: scriptStartIndex,
              });
            return;
          }

          if (VOID_ELEMENTS.has(tag)) return;

          const top = stack[stack.length - 1];
          if (!top) {
            const { line, column } = this.indexToLineColumn(
              lineStarts,
              closeIndex
            );
            issues.push({
              line,
              column,
              message: `Unexpected closing tag </${tag}>.`,
              ruleId: "html/tag-mismatch",
            });
            return;
          }

          if (top.tag === tag) {
            stack.pop();
            return;
          }

          // Mismatch: current close tag does not match the most recent open tag.
          // Try to recover by finding a matching open tag deeper in the stack.
          const { line, column } = this.indexToLineColumn(
            lineStarts,
            closeIndex
          );
          issues.push({
            line,
            column,
            message: `Mismatched closing tag </${tag}>. Expected </${top.tag}>.`,
            ruleId: "html/tag-mismatch",
          });

          const matchIndex = stack.map((s) => s.tag).lastIndexOf(tag);
          if (matchIndex >= 0) {
            // Pop any still-open tags above the matching one, so we can continue.
            stack.splice(matchIndex);
          }
        },
      },
      { recognizeSelfClosing: true }
    );

    parser.write(code);
    parser.end();

    // Lint inline <script> blocks after parsing (parser callbacks are sync).
    for (const block of scriptBlocks) {
      const { line, column } = this.indexToLineColumn(
        lineStarts,
        block.startIndex
      );
      const scriptIssues = await this.lintScript(
        block.code,
        "js",
        line,
        column
      );
      issues.push(...scriptIssues);
    }

    // Unclosed tags
    for (let i = stack.length - 1; i >= 0; i--) {
      const item = stack[i];
      const { line, column } = this.indexToLineColumn(lineStarts, item.index);
      issues.push({
        line,
        column,
        message: `Unclosed tag <${item.tag}>.`,
        ruleId: "html/unclosed-tag",
      });
    }

    return issues;
  }

  async check(code: string, fileType: FileType): Promise<CheckResult[]> {
    if (fileType === "html") {
      return this.checkHtml(code);
    }

    const config = await this.getEslintConfig(fileType);

    const eslint = new ESLint({
      useEslintrc: false,
      baseConfig: config,
    });

    const fileName = `temp.${fileType}`;

    const results = await eslint.lintText(code, { filePath: fileName });

    const issues: CheckResult[] = [];

    if (results && results.length > 0) {
      results[0].messages.forEach((msg) => {
        // Filter specifically for unused vars rules and no-undef rules.
        // Also allow parsing errors (fatal errors usually have no ruleId or a specific message)
        const isSyntaxError =
          !msg.ruleId && (msg.fatal || msg.message.includes("Parsing error"));

        if (
          isSyntaxError ||
          (msg.ruleId &&
            (msg.ruleId.includes("no-unused-vars") ||
              msg.ruleId === "no-undef" ||
              msg.ruleId.includes("no-undef"))) // Catch vue/no-undef-components if we added it, or others
        ) {
          issues.push({
            line: msg.line,
            column: msg.column,
            message: msg.message,
            ruleId: msg.ruleId,
          });
        }
      });
    }

    return issues;
  }
}
