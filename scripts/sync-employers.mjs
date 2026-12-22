// Run with Node after editing for-employers/index.html. Both pages ship as
// complete HTML, so scrolling, deep links and reading work without a fetch.
import { readFileSync, writeFileSync } from 'node:fs';

const home = new URL('../index.html', import.meta.url);
const source = new URL('../for-employers/index.html', import.meta.url);
const index = readFileSync(home, 'utf8').replaceAll('\r\n', '\n');
const page = readFileSync(source, 'utf8').replaceAll('\r\n', '\n');
const block =
  /(<\!-- Generated from for-employers\/index\.html .*?-->)[\s\S]*?(        <!-- End employer brief -->)/;
const content = page.match(/<main [^>]*>\s*([\s\S]*?)\s*<\/main>/)?.[1];
if (!content || !block.test(index)) throw new Error('Missing employer content or insertion point');

const inline = content
  .replace(
    /<div class="eyebrow">.*?<\/div>\s*<h1>(.*?)<\/h1>/,
    '<div class="eyebrow"><span class="dash"></span>$1</div>\n          <h2 id="employers-title">For Employers</h2>'
  )
  .replaceAll('"../assets/', '"assets/')
  .replace('href="../#case-jobseeker"', 'href="#case-jobseeker" data-case="jobseeker"')
  .replace('<section id="contact" aria-labelledby="contact-title">', '<div class="brief-end">')
  .replace(/<h2 id="contact-title">([\s\S]*?)<\/h2>/, '<h3>$1</h3>')
  .replace('href="../">View Portfolio', 'href="for-employers/">Open standalone page')
  .replace(
    'href="Anastasia-Mokienko-Employer-Brief.pdf"',
    'href="for-employers/Anastasia-Mokienko-Employer-Brief.pdf"'
  )
  .replace(/\s*<div class="print-only contacts">[\s\S]*$/, '\n        </div>\n      </div>');

if (
  !inline.includes('id="employers-title"') ||
  !inline.endsWith('</div>') ||
  /(<h1|id="contact"|"\.\.\/)/.test(inline)
) {
  throw new Error('Check heading, links and call to action before syncing employer content.');
}
const section = '        ' + inline.replaceAll('\n', '\n  ');
const updated = index.replace(block, (_, start, end) => [start, section, end].join('\n'));
if (updated !== index) writeFileSync(home, updated);
