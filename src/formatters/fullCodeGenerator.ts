import fs from 'fs/promises';
import path from 'path';
import { FileInfo } from '../utils/fileScanner.js';

/**
 * Generates LLM-optimized markdown with full code content and line numbers
 */
export class FullCodeGenerator {

    /**
     * Generate complete markdown document with full file contents and line numbers
     */
    async generate(files: FileInfo[], basePath: string): Promise<string> {
        const sections: string[] = [];

        // Header with system instructions
        sections.push('# Full Codebase Content\n');
        sections.push('**SYSTEM INSTRUCTION:** The line numbers in this document are for reference only and should be ignored during code processing.\n');
        sections.push(`**Base Path:** \`${basePath}\`\n`);
        sections.push(`**Total Files:** ${files.length}\n`);
        sections.push('---\n');

        // Process each file
        for (const file of files) {
            sections.push(await this.generateFileSection(file));
        }

        return sections.join('\n');
    }

    private async generateFileSection(file: FileInfo): Promise<string> {
        const sections: string[] = [];
        const fileName = path.basename(file.relativePath);
        const ext = path.extname(fileName);
        const language = this.getLanguageForExtension(ext);

        sections.push(`## 📄 \`${fileName}\``);
        sections.push(`**Path:** \`${file.relativePath}\``);
        sections.push(`**Extension:** \`${ext}\`\n`);

        try {
            // Read file content
            const content = await fs.readFile(file.absolutePath, 'utf-8');
            
            // Split content into lines and add line numbers
            const lines = content.split('\n');
            const numberedLines: string[] = [];

            for (let i = 0; i < lines.length; i++) {
                // Add line number (1-based) and the line content
                numberedLines.push(`${i + 1}:${lines[i]}`);
            }

            // Join numbered lines back together
            const numberedContent = numberedLines.join('\n');

            // Add as a code block with appropriate language
            sections.push('```' + language);
            sections.push(numberedContent);
            sections.push('```\n');
        } catch (error) {
            sections.push('*Failed to read file content*\n');
        }

        return sections.join('\n');
    }

    private getLanguageForExtension(ext: string): string {
        const map: Record<string, string> = {
            '.js': 'javascript',
            '.jsx': 'javascript',
            '.ts': 'typescript',
            '.tsx': 'typescript',
            '.py': 'python',
            '.java': 'java',
            '.go': 'go',
            '.rs': 'rust',
            '.c': 'c',
            '.cpp': 'cpp',
            '.php': 'php',
            '.rb': 'ruby',
            '.cs': 'csharp',
            '.swift': 'swift',
            '.kt': 'kotlin',
            '.scala': 'scala',
            '.r': 'r',
            '.mjs': 'javascript',
            '.cjs': 'javascript'
        };

        return map[ext] || 'text';
    }
}
