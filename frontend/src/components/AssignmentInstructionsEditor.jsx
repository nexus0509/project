import React, { useEffect, useRef } from 'react';

const cleanInstructionsHtml = (html = '') => {
  const documentNode = new DOMParser().parseFromString(html, 'text/html');
  const allowedTags = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'UL', 'OL', 'LI', 'H2', 'H3', 'H4', 'SPAN', 'FONT', 'DIV']);
  const clean = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) {
        if (!allowedTags.has(child.tagName)) {
          if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'SVG', 'MATH'].includes(child.tagName)) {
            child.remove();
            return;
          }
          child.replaceWith(...child.childNodes);
          return;
        }
        [...child.attributes].forEach((attribute) => {
          const allowed = child.tagName === 'FONT' && ((attribute.name === 'color' && /^#[0-9a-f]{6}$/i.test(attribute.value)) || (attribute.name === 'size' && /^[1-7]$/.test(attribute.value)));
          if (attribute.name === 'style') {
            const safeStyles = [];
            for (let index = 0; index < child.style.length; index += 1) {
              const property = child.style.item(index);
              const styleValue = child.style.getPropertyValue(property).trim();
              const safeValue = (property === 'font-size' && /^(?:[1-9]|[1-3][0-9]|40)px$/.test(styleValue))
                || (['color', 'background-color'].includes(property) && /^#[0-9a-f]{6}$/i.test(styleValue))
                || (property === 'text-align' && /^(left|center|right|justify)$/.test(styleValue))
                || (property === 'font-family' && /^(Arial|Georgia|Verdana|monospace|'Times New Roman')$/i.test(styleValue));
              if (safeValue) safeStyles.push(`${property}: ${styleValue}`);
            }
            if (safeStyles.length) child.setAttribute('style', safeStyles.join('; '));
            else child.removeAttribute('style');
          } else if (!allowed) child.removeAttribute(attribute.name);
        });
        clean(child);
      } else if (child.nodeType !== Node.TEXT_NODE) child.remove();
    });
  };
  clean(documentNode.body);
  return documentNode.body.innerHTML;
};

export function InstructionsText({ html, className = '' }) {
  const safeHtml = cleanInstructionsHtml(html || '');
  return <div className={`assignment-instructions whitespace-pre-wrap text-sm leading-6 ${className}`} dangerouslySetInnerHTML={{ __html: safeHtml }} />;
}

export default function AssignmentInstructionsEditor({ value, onChange }) {
  const editorRef = useRef(null);
  const fontSizeRef = useRef(16);
  const savedRangeRef = useRef(null);
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (value || '')) editorRef.current.innerHTML = value || '';
  }, [value]);

  const saveSelection = () => {
    const selection = window.getSelection();
    if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) savedRangeRef.current = selection.getRangeAt(0).cloneRange();
  };
  const restoreSelection = () => {
    if (!savedRangeRef.current || !editorRef.current) return false;
    editorRef.current.focus();
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(savedRangeRef.current);
    return true;
  };
  const runCommand = (command, commandValue) => {
    restoreSelection();
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    saveSelection();
    onChange(cleanInstructionsHtml(editorRef.current?.innerHTML || ''));
  };
  const changeFontSize = (delta) => {
    restoreSelection();
    const selection = window.getSelection();
    if (!editorRef.current || !selection || selection.rangeCount === 0 || !editorRef.current.contains(selection.anchorNode)) return;
    const range = selection.getRangeAt(0);
    fontSizeRef.current = Math.max(10, Math.min(40, fontSizeRef.current + delta));
    if (range.collapsed) {
      const marker = document.createElement('span');
      marker.style.fontSize = `${fontSizeRef.current}px`;
      marker.append(document.createTextNode('\u200b'));
      range.insertNode(marker);
      range.setStart(marker.firstChild, 1);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      const wrapper = document.createElement('span');
      wrapper.style.fontSize = `${fontSizeRef.current}px`;
      try {
        range.surroundContents(wrapper);
      } catch {
        wrapper.append(range.extractContents());
        range.insertNode(wrapper);
      }
      selection.removeAllRanges();
      const caret = document.createRange();
      caret.selectNodeContents(wrapper);
      caret.collapse(false);
      selection.addRange(caret);
    }
    onChange(cleanInstructionsHtml(editorRef.current.innerHTML));
    saveSelection();
  };
  const applySelectionStyle = (property, value) => {
    restoreSelection();
    const selection = window.getSelection();
    if (!editorRef.current || !selection || !selection.rangeCount || !editorRef.current.contains(selection.anchorNode)) return;
    const range = selection.getRangeAt(0);
    if (range.collapsed) return;
    const span = document.createElement('span');
    span.style[property] = value;
    try { range.surroundContents(span); }
    catch { span.append(range.extractContents()); range.insertNode(span); }
    selection.removeAllRanges();
    const caret = document.createRange();
    caret.selectNodeContents(span);
    caret.collapse(false);
    selection.addRange(caret);
    onChange(cleanInstructionsHtml(editorRef.current.innerHTML));
    saveSelection();
  };
  const update = () => {
    if (!editorRef.current) return;
    const plainText = editorRef.current.innerText || '';
    if (plainText.length > 2000) {
      editorRef.current.innerText = plainText.slice(0, 2000);
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    onChange(cleanInstructionsHtml(editorRef.current.innerHTML));
  };
  const buttonClass = 'rounded-lg border border-cyan-500/20 bg-slate-900 px-3 py-1.5 text-sm text-slate-200 hover:bg-cyan-500/10';

  return <div className="overflow-hidden rounded-xl border border-cyan-500/20 bg-slate-900 focus-within:border-cyan-400">
    <div className="flex flex-wrap items-center gap-2 border-b border-cyan-500/10 bg-slate-950/70 p-2" aria-label="Instruction formatting">
      <button type="button" className={buttonClass} title="Decrease font size" onMouseDown={(event) => event.preventDefault()} onClick={() => changeFontSize(-2)}>A−</button>
      <button type="button" className={buttonClass} title="Increase font size" onMouseDown={(event) => event.preventDefault()} onClick={() => changeFontSize(2)}>A+</button>
      <select aria-label="Font family" className={buttonClass} defaultValue="Arial" onChange={(event) => applySelectionStyle('fontFamily', event.target.value)}><option value="Arial">Arial</option><option value="Georgia">Georgia</option><option value="'Times New Roman'">Times New Roman</option><option value="Verdana">Verdana</option><option value="monospace">Monospace</option></select>
      <button type="button" className={`${buttonClass} font-bold`} title="Bold" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('bold')}>B</button>
      <button type="button" className={`${buttonClass} italic`} title="Italic" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('italic')}>I</button>
      <label className={`${buttonClass} flex cursor-pointer items-center gap-2`} title="Text color">Color <input aria-label="Text color" type="color" className="h-5 w-6 cursor-pointer bg-transparent" onChange={(event) => runCommand('foreColor', event.target.value)} /></label>
      <label className={`${buttonClass} flex cursor-pointer items-center gap-2`} title="Highlight selected text">Highlight <input aria-label="Highlight color" type="color" defaultValue="#ffff00" className="h-5 w-6 cursor-pointer bg-transparent" onChange={(event) => applySelectionStyle('backgroundColor', event.target.value)} /></label>
      <button type="button" className={`${buttonClass} underline`} title="Underline" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('underline')}>U</button>
      <button type="button" className={buttonClass} title="Bulleted list" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('insertUnorderedList')}>• List</button>
      <button type="button" className={buttonClass} title="Numbered list" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('insertOrderedList')}>1. List</button>
      <button type="button" className={buttonClass} title="Align left" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('justifyLeft')}>⇤</button>
      <button type="button" className={buttonClass} title="Center" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('justifyCenter')}>↔</button>
      <button type="button" className={buttonClass} title="Align right" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('justifyRight')}>⇥</button>
      <select aria-label="Text style" className={buttonClass} defaultValue="P" onChange={(event) => runCommand('formatBlock', event.target.value)}>
        <option value="P">Paragraph</option><option value="H2">Heading</option><option value="H3">Subheading</option><option value="H4">Small heading</option>
      </select>
      <button type="button" className={buttonClass} title="Undo" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('undo')}>↶</button>
      <button type="button" className={buttonClass} title="Redo" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('redo')}>↷</button>
      <button type="button" className={buttonClass} title="Clear formatting" onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('removeFormat')}>Clear</button>
    </div>
    <div ref={editorRef} id="weekly-assignment-description" role="textbox" aria-label="Instructions" aria-multiline="true" contentEditable suppressContentEditableWarning onInput={() => { update(); saveSelection(); }} onKeyUp={saveSelection} onMouseUp={saveSelection} onBlur={update} onPaste={(event) => { event.preventDefault(); const plain = event.clipboardData.getData('text/plain'); document.execCommand('insertText', false, plain); }} className="min-h-32 max-h-96 overflow-y-auto px-3 py-2.5 text-white outline-none [&_h2]:my-2 [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:my-2 [&_h3]:text-xl [&_h3]:font-semibold [&_h4]:my-2 [&_h4]:text-lg [&_li]:ml-5 [&_li]:list-disc [&_ol]:list-decimal [&_ul]:list-disc" data-placeholder="Share the tasks and submission instructions..." />
    <div className="border-t border-cyan-500/10 px-3 py-1.5 text-right text-xs text-slate-500">Up to 2,000 characters</div>
  </div>;
}
