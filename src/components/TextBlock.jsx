import { React } from 'uebersicht';
import { marked } from 'marked';

import { Card } from './Card.jsx';

/**
 * 在中英文/数字之间添加空格（pangu.js 简化版）
 */
function addCjkSpacing(text) {
  // 中文 + 英文/数字
  text = text.replace(/([\u4e00-\u9fa5])([a-zA-Z0-9])/g, '$1 $2');
  // 英文/数字 + 中文
  text = text.replace(/([a-zA-Z0-9])([\u4e00-\u9fa5])/g, '$1 $2');
  return text;
}

/**
 * 处理单个段落的内容
 */
function processParagraph(content) {
  // 1. 数字 + 紧跟的单位作为整体高亮（"6月"、"15号"、"3件事"）
  // 匹配：数字 + 可选空格 + 中文单位（月/日/号/年/个/件/项/条/章/节/天/周/小时/分钟）
  content = content.replace(
    /(\d+)\s?([个月日号年项条章节天周小时分钟])/g,
    '<span style="color: #9B8B6E; font-weight: 500;">$1$2</span>'
  );

  // 2. 关键标点：中文冒号"："后面的内容加粗
  content = content.replace(/：([^<]+)/g, '：<span style="font-weight: 550;">$1</span>');

  // 3. 首句强调：到第一个句号/问号/叹号为止
  let sentenceEnd = -1;
  let inTag = false;
  for (let i = 0; i < content.length; i++) {
    if (content[i] === '<') {
      inTag = true;
    } else if (content[i] === '>') {
      inTag = false;
    } else if (!inTag && /[。！\?]/.test(content[i])) {
      sentenceEnd = i;
      break;
    }
  }

  if (sentenceEnd !== -1) {
    const sentence = content.slice(0, sentenceEnd + 1);
    const rest = content.slice(sentenceEnd + 1);
    content = `<span style="color: #3A3530; font-weight: 450;">${sentence}</span>${rest}`;
  }

  // 4. 首字下沉：第一个非空白可见字符（不判断中英文）
  let firstCharIndex = -1;
  let inTag2 = false;
  for (let i = 0; i < content.length; i++) {
    if (content[i] === '<') {
      inTag2 = true;
    } else if (content[i] === '>') {
      inTag2 = false;
    } else if (!inTag2 && /\S/.test(content[i])) {
      firstCharIndex = i;
      break;
    }
  }

  if (firstCharIndex !== -1) {
    const before = content.slice(0, firstCharIndex);
    const char = content[firstCharIndex];
    const after = content.slice(firstCharIndex + 1);
    content = `${before}<span style="font-size: 1.4em; font-weight: 500; color: #2C2825;">${char}</span>${after}`;
  }

  return content;
}

function processMarkdown(text) {
  if (!text) return '';

  // Step 1: Replace ==highlight== before markdown parsing
  text = text.replace(/==(.+?)==/g, '<mark>$1</mark>');

  // Step 2: Parse markdown
  let html = marked.parse(text);

  // Step 3: Add spaces between Chinese and English/numbers (pangu.js)
  // 只在文本节点中处理，避免破坏 HTML 标签
  html = html.replace(/>([^<]*?)</g, (match, textContent) => {
    const spaced = addCjkSpacing(textContent);
    return `>${spaced}<`;
  });

  // Step 4: Process each paragraph
  html = html.replace(
    /<p>(.*?)<\/p>/gs,
    (match, content) => {
      const processed = processParagraph(content);
      return `<p style="margin-bottom: 18px;">${processed}</p>`;
    }
  );

  return html;
}

function renderMarkdown(text, styles, isFortune) {
  if (!text) {
    return <div />;
  }

  const processed = processMarkdown(text);
  const blockStyle = isFortune
    ? { ...styles.markdownBlock, fontSize: '17px', lineHeight: 2.0 }
    : styles.markdownBlock;

  return (
    <div
      className="deskboard-markdown"
      style={blockStyle}
      dangerouslySetInnerHTML={{ __html: processed }}
    />
  );
}

function renderList(items, styles) {
  if (!items.length) {
    return <div />;
  }

  return (
    <ul style={styles.list}>
      {items.map((item, index) => (
        <li key={`${item}-${index}`}>{item}</li>
      ))}
    </ul>
  );
}

export function TextBlock({ module, styles }) {
  const isFortune = module.title === '本月运势';

  return (
    <Card title={module.title} icon={module.icon} styles={styles} tone={module.tone}>
      {module.mode === 'list'
        ? renderList(module.items, styles)
        : renderMarkdown(module.text, styles, isFortune)}
    </Card>
  );
}
