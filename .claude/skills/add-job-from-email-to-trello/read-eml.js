#!/usr/bin/env node
// Prints the headers, the readable text and the attachment list of an .eml file.
// Usage: node read-eml.js <file.eml> [--save-attachments <dir>]
// No dependencies. Inline images (logos in signatures) are listed but never saved.
'use strict';
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const file = args[0];
const saveIdx = args.indexOf('--save-attachments');
const saveDir = saveIdx > -1 ? args[saveIdx + 1] : null;
if (!file || (saveIdx > -1 && !saveDir)) {
  console.error('Usage: node read-eml.js <file.eml> [--save-attachments <dir>]');
  process.exit(1);
}

// latin1 keeps every byte as one character, so bodies can be decoded per part later.
const raw = fs.readFileSync(file).toString('latin1');

function splitHeadBody(s) {
  const m = /\r?\n\r?\n/.exec(s);
  return m ? [s.slice(0, m.index), s.slice(m.index + m[0].length)] : [s, ''];
}

function parseHeaders(head) {
  const headers = {};
  for (const line of head.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    const key = line.slice(0, i).toLowerCase();
    if (!(key in headers)) headers[key] = line.slice(i + 1).trim();
  }
  return headers;
}

function decodeBytes(buf, charset) {
  try {
    return new TextDecoder((charset || 'utf-8').toLowerCase()).decode(buf);
  } catch (e) {
    return buf.toString('latin1');
  }
}

const unhex = s => s.replace(/=([0-9A-Fa-f]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));

// RFC 2047 encoded words in headers: =?utf-8?B?...?= and =?utf-8?Q?...?=
function decodeWords(s) {
  return (s || '').replace(/=\?([^?]+)\?([bBqQ])\?([^?]*)\?=(\s+(?==\?))?/g, (_, charset, enc, text) => {
    const buf = enc.toUpperCase() === 'B'
      ? Buffer.from(text, 'base64')
      : Buffer.from(unhex(text.replace(/_/g, ' ')), 'latin1');
    return decodeBytes(buf, charset);
  });
}

function param(value, name) {
  const m = new RegExp(name + '\\*?=(?:"([^"]*)"|([^;\\s]*))', 'i').exec(value || '');
  return m ? (m[1] !== undefined ? m[1] : m[2]) : null;
}

function decodeBody(body, encoding) {
  const enc = (encoding || '').toLowerCase();
  if (enc === 'base64') return Buffer.from(body.replace(/\s+/g, ''), 'base64');
  if (enc === 'quoted-printable') return Buffer.from(unhex(body.replace(/=\r?\n/g, '')), 'latin1');
  return Buffer.from(body, 'latin1');
}

const parts = [];
function walk(s) {
  const [head, body] = splitHeadBody(s);
  const headers = parseHeaders(head);
  const type = headers['content-type'] || 'text/plain';
  const boundary = param(type, 'boundary');
  if (/^multipart\//i.test(type) && boundary) {
    for (const segment of body.split('--' + boundary).slice(1)) {
      if (segment.startsWith('--')) break;
      walk(segment.replace(/^\r?\n/, ''));
    }
  } else if (/^message\/rfc822/i.test(type)) {
    walk(decodeBody(body, headers['content-transfer-encoding']).toString('latin1'));
  } else {
    const disposition = headers['content-disposition'] || '';
    parts.push({
      type: type.split(';')[0].trim().toLowerCase(),
      charset: param(type, 'charset'),
      name: decodeWords(param(disposition, 'filename') || param(type, 'name') || ''),
      inline: /^inline/i.test(disposition) || Boolean(headers['content-id']),
      data: decodeBody(body, headers['content-transfer-encoding']),
    });
  }
  return headers;
}

function htmlToText(html) {
  return html
    .replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, '')
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, '$2 <$1>')
    .replace(/<(br|\/p|\/div|\/li|\/tr|\/h[1-6])\b[^>]*>/gi, '\n')
    .replace(/<li\b[^>]*>/gi, '  * ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

const top = walk(raw);
const isBody = p => !p.name && p.type.startsWith('text/');
const plain = parts.find(p => isBody(p) && p.type === 'text/plain');
const html = parts.find(p => isBody(p) && p.type === 'text/html');
let text = '';
if (plain) text = decodeBytes(plain.data, plain.charset);
if (!text.trim() && html) text = htmlToText(decodeBytes(html.data, html.charset));

for (const name of ['From', 'To', 'Cc', 'Reply-To', 'Date', 'Subject']) {
  const value = top[name.toLowerCase()];
  if (value) console.log(name + ': ' + decodeWords(value));
}
console.log('\n----- BODY -----\n');
console.log(text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim());

const files = parts.filter(p => p.name);
console.log('\n----- ATTACHMENTS -----\n');
if (!files.length) console.log('none');
if (saveDir) fs.mkdirSync(saveDir, { recursive: true });
files.forEach((p, i) => {
  let line = `${p.name} (${p.type}, ${Math.round(p.data.length / 1024)} KB${p.inline ? ', inline image or logo' : ''})`;
  if (saveDir && !p.inline) {
    // basename and a strict character set, so a crafted file name cannot leave the folder
    const safe = path.basename(p.name).replace(/[^\w.\- ()]/g, '_');
    const target = path.join(saveDir, `${i + 1}-${safe}`);
    fs.writeFileSync(target, p.data);
    line += ' -> saved to ' + target;
  }
  console.log(line);
});
