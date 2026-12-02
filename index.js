export function setup(ctx) {
  const BAR_ID = 'lumi-quick-symbol-bar';

  function getInputBox() {
    return (
      document.querySelector('textarea') ||
      document.querySelector('[contenteditable="true"]')
    );
  }

  function insertText(el, text, cursorOffset = 0) {
    if (!el) return;
    el.focus();

    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      const start = el.selectionStart ?? el.value.length;
      const end = el.selectionEnd ?? el.value.length;
      const nextValue = el.value.slice(0, start) + text + el.value.slice(end);

      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value'
      )?.set;

      if (nativeSetter) {
        nativeSetter.call(el, nextValue);
      } else {
        el.value = nextValue;
      }

      el.dispatchEvent(new Event('input', { bubbles: true }));
      const newPos = start + text.length + cursorOffset;
      el.setSelectionRange(newPos, newPos);
    } else {
      document.execCommand('insertText', false, text);
      if (cursorOffset < 0) {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          const pos = Math.max(0, range.startOffset + cursorOffset);
          range.setStart(range.startContainer, pos);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
    }
  }

  function mountBar() {
    const inputEl = getInputBox();
    const existing = document.getElementById(BAR_ID);

    if (!inputEl) {
      if (existing) existing.style.display = 'none';
      return;
    }

    if (existing) {
      existing.style.display = 'flex';
      return;
    }

    const bar = document.createElement('div');
    bar.id = BAR_ID;
    Object.assign(bar.style, {
      position: 'fixed',
      left: '12px',
      bottom: '108px',
      display: 'flex',
      gap: '8px',
      padding: '5px 8px',
      borderRadius: '12px',
      background: 'rgba(28, 25, 38, 0.95)',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
      zIndex: '99999'
    });

    [
      { label: '*', text: '*', offset: 0 },
      { label: '**', text: '**', offset: -1 },
      { label: '"', text: '"', offset: 0 },
      { label: '""', text: '""', offset: -1 }
    ].forEach(({ label, text, offset }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      Object.assign(btn.style, {
        minWidth: '38px',
        height: '32px',
        padding: '0 10px',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        background: '#2c283d',
        color: '#ffffff',
        fontSize: '15px',
        fontWeight: '700',
        lineHeight: '1'
      });

      const handlePress = (e) => {
        e.preventDefault();
        e.stopPropagation();
        insertText(getInputBox(), text, offset);
      };

      btn.addEventListener('touchstart', handlePress, { passive: false });
      btn.addEventListener('mousedown', handlePress);

      bar.appendChild(btn);
    });

    document.body.appendChild(bar);
  }

  const timer = setInterval(mountBar, 600);
  mountBar();

  return () => {
    clearInterval(timer);
    document.getElementById(BAR_ID)?.remove();
  };
}
