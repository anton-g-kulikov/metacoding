/**
 * TypeScript type definitions for metacoding CLI
 */

export type AgentVendor = 'codex' | 'claude-code' | 'antigravity';
export type AgentVendorOption = AgentVendor | 'all';
/**
 * A name the --vendor option accepts: an agent, `all`, or `grok`, which names
 * the same install as `antigravity`.
 */
export type AgentVendorName = AgentVendorOption | 'grok';

export interface InitOptions {
  template: string;
  force?: boolean;
  skipGit?: boolean;
  vendor?: AgentVendorName;
}

export interface UpdateOptions {
  template?: string;
  backup?: boolean;
  force?: boolean;
  dryRun?: boolean;
  strict?: boolean;
  vendor?: AgentVendorName;
}

export interface ProjectConfig {
  name: string;
  description: string;
  techStack: string[];
  projectType: string;
  testFramework?: string;
  buildTool?: string;
  vendor: AgentVendor;
}

/**
 * The answers given at init, read back from an installed project context.
 * A value is undefined when the file or its line is missing.
 */
export interface InstalledProjectContext {
  name: string | undefined;
  description: string | undefined;
  projectType: string | undefined;
  techStack: string[] | undefined;
}

export interface Template {
  name: string;
  description: string;
  files: TemplateFile[];
  prompts: TemplatePrompt[];
  vscodeSettings?: Record<string, any>;
}

export interface TemplateFile {
  source: string;
  destination: string;
  template: boolean;
}

export interface TemplatePrompt {
  name: string;
  type: 'input' | 'list' | 'confirm';
  message: string;
  choices?: string[];
  default?: any;
  validate?: (input: any) => boolean | string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  code: string;
  message: string;
  file?: string;
  fixable: boolean;
}

export interface ValidationWarning {
  code: string;
  message: string;
  file?: string;
}

export interface FileSystemResult {
  success: boolean;
  error?: string;
  created?: string[];
  updated?: string[];
  skipped?: string[];
}

export interface ConflictResolution {
  action: 'keep' | 'replace' | 'skip';
  userFileName?: string | undefined;
  applyToAll?: boolean;
}

export interface UpdateConflict {
  filePath: string;
  templateContent: string;
  userContent: string;
  hasChanges: boolean;
}

export interface BackupResult {
  backupPath: string;
  timestamp: string;
  filesBackedUp: string[];
}
