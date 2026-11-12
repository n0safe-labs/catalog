#!/usr/bin/env bun
/** Validate every products/<name>.json against the listing rules (no dependencies). */
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const dir = resolve(import.meta.dir, '..', 'products')
const slug = /^[a-z0-9][a-z0-9-]*$/
const problems: string[] = []
const seen = new Set<string>()

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    let entry: Record<string, unknown>
    try {
        entry = JSON.parse(readFileSync(join(dir, file), 'utf8')) as Record<string, unknown>
    } catch (error) {
        problems.push(`${file}: invalid JSON (${(error as Error).message})`)
        continue
    }
    const fail = (msg: string) => problems.push(`${file}: ${msg}`)
    for (const key of ['name', 'category', 'repo', 'branch', 'description']) {
        if (typeof entry[key] !== 'string' || (entry[key] as string).length === 0) fail(`"${key}" must be a non-empty string`)
    }
    if (typeof entry.name === 'string') {
        if (!slug.test(entry.name)) fail('"name" must be lowercase letters, digits and hyphens')
        if (`${entry.name}.json` !== file) fail(`file must be named ${entry.name}.json`)
        if (seen.has(entry.name)) fail('duplicate name')
        seen.add(entry.name)
    }
    if (typeof entry.category === 'string' && !slug.test(entry.category)) fail('"category" must be lowercase letters, digits and hyphens')
    if (typeof entry.repo === 'string' && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(entry.repo)) fail('"repo" must be owner/repo')
    if (entry.status !== undefined && entry.status !== 'active' && entry.status !== 'archived') fail('"status" must be active or archived')
    const known = new Set(['name', 'category', 'repo', 'branch', 'description', 'status'])
    for (const key of Object.keys(entry)) if (!known.has(key)) fail(`unknown field "${key}"`)
}

if (problems.length > 0) {
    console.error(problems.map((p) => `  - ${p}`).join('\n'))
    process.exit(1)
}
console.log(`catalog valid: ${seen.size} product(s)`)
