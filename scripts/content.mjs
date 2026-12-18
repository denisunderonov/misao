import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseDocument } from 'yaml';
import { z } from 'zod';

const text = z.string().trim().min(1);
const identifier = text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const order = z.number().int().min(0);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, 'Invalid calendar date');

const siteSchema = z.object({
  title: text, shortTitle: text, description: text, academicYear: text, footer: text,
  adminUrl: z.union([z.literal(''), z.string().url().refine((value) => value.startsWith('https://'), 'Use HTTPS')]),
  demo: z.boolean(),
  githubUrl: z.string().url().refine((value) => /^https:\/\/github\.com\/[a-zA-Z0-9-]+\/?$/.test(value), 'Use a GitHub profile URL'),
});
const subjectSchema = z.object({
  id: identifier, title: text, isNew: z.boolean().default(false), isUpdated: z.boolean().default(false),
  icon: z.enum(['calculator', 'code', 'globe', 'database', 'braces', 'book']),
  color: z.enum(['blue', 'mint', 'violet', 'peach']),
  sections: z.array(z.object({ id: identifier, title: text, order })),
});
// Serve only ordinary course files from the repository's upload directory.
const allowedExtensions = new Set(['pdf', 'doc', 'docx', 'odt', 'xls', 'xlsx', 'ods', 'csv', 'ppt', 'pptx', 'odp', 'txt', 'md', 'zip', 'rar', '7z', 'py', 'ipynb', 'sql', 'json', 'jpg', 'jpeg', 'png', 'gif', 'webp']);
const attachmentPath = z.string().refine((value) => {
  if (!/^\/uploads\/[^?#%\\\u0000-\u001f\u007f]+$/u.test(value)) return false;
  const segments = value.slice('/uploads/'.length).split('/');
  if (segments.some((segment) => !segment || segment === '.' || segment === '..')) return false;
  const extension = path.extname(segments.at(-1)).slice(1).toLowerCase();
  return allowedExtensions.has(extension);
}, 'Use a supported file in /uploads/');
const topicSchema = z.object({
  subject: identifier, section: identifier, slug: identifier, title: text, isNew: z.boolean().default(false), isUpdated: z.boolean().default(false),
  order, updatedAt: date, createdAt: date.optional(), authorName: text.optional(), authorGithub: z.string().regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/).optional(), published: z.boolean().default(true), body: text,
  attachmentsFirst: z.boolean().default(false),
  attachments: z.preprocess((value) => value === null ? undefined : value, z.array(attachmentPath).refine((files) => new Set(files).size === files.length, 'Duplicate attachments').default([])),
});

function assertUnique(values, label) {
  if (new Set(values).size !== values.length) throw new Error(`Duplicate ${label}`);
}

/** Validate published content. Unfinished drafts stay outside the public bundle. */
export function validateContent(input) {
  const site = siteSchema.parse(input.site);
  const subjects = z.array(subjectSchema).parse(input.subjects);
  assertUnique(subjects.map((subject) => subject.id), 'subject id');
  for (const subject of subjects) {
    assertUnique(subject.sections.map((section) => section.id), `section id in ${subject.id}`);
    subject.sections.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  }
  if (!Array.isArray(input.topics)) throw new Error('topics must be an array');
  const topics = input.topics.filter((topic) => topic.published !== false).map((topic) => topicSchema.parse(topic));
  if (input.assignments !== undefined && !Array.isArray(input.assignments)) throw new Error('assignments must be an array');
  const assignments = (input.assignments ?? []).filter((assignment) => assignment.published !== false).map((assignment) => topicSchema.parse(assignment));
  if (input.assessments !== undefined && !Array.isArray(input.assessments)) throw new Error('assessments must be an array');
  const assessments = (input.assessments ?? []).filter((item) => item.published !== false).map((item) => topicSchema.parse(item));
  assertUnique(assessments.map((item) => `${item.subject}/${item.slug}`), 'assessment slug');
  assertUnique(topics.map((topic) => `${topic.subject}/${topic.slug}`), 'topic slug');
  assertUnique(assignments.map((assignment) => `${assignment.subject}/${assignment.slug}`), 'assignment slug');
  for (const topic of [...topics, ...assignments, ...assessments]) {
    const subject = subjects.find((item) => item.id === topic.subject);
    if (!subject) throw new Error(`Unknown subject: ${topic.subject}`);
    if (!subject.sections.some((section) => section.id === topic.section)) throw new Error(`Unknown section: ${topic.section}`);
  }
  topics.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
  assignments.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
  assessments.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
  return { site, subjects, topics, assignments, assessments };
}

export function loadContent(rootDir) {
  const contentDir = path.join(rootDir, 'content');
  const site = JSON.parse(fs.readFileSync(path.join(contentDir, 'site.json'), 'utf8'));
  const { subjects } = JSON.parse(fs.readFileSync(path.join(contentDir, 'subjects.json'), 'utf8'));
  function loadCollection(collection) {
    const directory = path.join(contentDir, collection);
    // Git does not retain empty directories after the owner removes the last entry.
    if (!fs.existsSync(directory)) return [];
    return fs.readdirSync(directory).filter((name) => name.endsWith('.md')).sort().map((name) => {
      const source = fs.readFileSync(path.join(directory, name), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
      const lines = source.split('\n');
      const closing = lines.indexOf('---', 1);
      const label = `Invalid YAML frontmatter: ${collection}/${name}`;
      // Only YAML metadata. Never dispatch an engine named by the document.
      if (lines[0] !== '---' || closing < 0) throw new Error(label);
      const document = parseDocument(lines.slice(1, closing).join('\n'), { schema: 'core', uniqueKeys: true });
      if (document.errors.length || document.warnings.length) throw new Error(label);
      let data;
      try { data = document.toJS({ maxAliasCount: 50 }); } catch { throw new Error(label); }
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error(label);
      if (!data.createdAt) {
        try {
          const history = execFileSync('git', ['log', '--follow', '--diff-filter=A', '--format=%aI', '--', path.join('content', collection, name)], { cwd: rootDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n').filter(Boolean);
          data.createdAt = history.at(-1)?.slice(0, 10);
        } catch { /* A checkout may not include Git history. */ }
        data.createdAt ||= new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      }
      return { ...data, body: lines.slice(closing + 1).join('\n').trim() };
    });
  }
  const topics = loadCollection('topics');
  const assignments = loadCollection('assignments');
  const assessments = loadCollection('assessments');
  const content = validateContent({ site, subjects, topics, assignments, assessments });
  const uploadsDir = path.resolve(rootDir, 'public/uploads');
  for (const material of [...content.topics, ...content.assignments, ...content.assessments]) {
    for (const attachment of material.attachments) {
      const target = path.join(uploadsDir, attachment.slice('/uploads/'.length));
      if (!fs.existsSync(target) || !fs.statSync(target).isFile()) throw new Error(`Attachment not found: ${attachment}`);
      const realRoot = fs.realpathSync(uploadsDir);
      const realTarget = fs.realpathSync(target);
      if (!realTarget.startsWith(realRoot + path.sep)) throw new Error(`Invalid attachment: ${attachment}`);
    }
  }
  return content;
}
