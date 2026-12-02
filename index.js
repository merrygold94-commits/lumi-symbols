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

  function findBottomToolbar(inputEl) {
    let parent = inputEl?.parentElement;
    for (let i = 0; i < 6 && parent; i++) {
      const children = Array.from(parent.children);
      const toolbarCandidate = children.find(
        (child) =>
          !child.contains(inputEl) &&
          child.querySelectorAll('button').length >= 4 &&
          child.offsetHeight > 0 &&
          child.offsetHeight < 65
      );
      if (toolbarCandidate) return toolbarCandidate;
      parent = parent.parentElement;
    }
    return null;
  }

  function insertIntoToolbar(toolbar, bar) {
    const nonBarChildren = Array.from(toolbar.children).filter(
      (el) => el.id !== BAR_ID
    );
    if (nonBarChildren.length >= 2) {
      toolbar.insertBefore(bar, nonBarChildren[1]);
    } else {
      toolbar.appendChild(bar);
    }
  }

  function mountBar() {
    const inputEl = getInputBox();
    const existing = document.getElementById(BAR_ID);

    if (!inputEl) {
      if (existing) existing.style.display = 'none';
      return;
    }

    const toolbar = findBottomToolbar(inputEl);

    if (existing) {
      existing.style.display = 'inline-flex';
      if (toolbar && existing.parentElement !== toolbar) {
        insertIntoToolbar(toolbar, existing);
      }
      return;
    }

    const bar = document.createElement('div');
    bar.id = BAR_ID;

    if (toolbar) {
      Object.assign(bar.style, {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        margin: '0 4px',
        flexShrink: '0'
      });
    } else {
      Object.assign(bar.style, {
        position: 'fixed',
        left: '48px',
        bottom: '64px',
        display: 'inline-flex',
        gap: '4px',
        zIndex: '99999'
      });
    }

    [
      { label: '**', text: '**', offset: -1 },
      { label: '""', text: '""', offset: -1 }
    ].forEach(({ label, text, offset }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      Object.assign(btn.style, {
        minWidth: '28px',
        height: '26px',
        padding: '0 6px',
        borderRadius: '6px',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        background: 'rgba(255, 255, 255, 0.08)',
        color: '#e2e0ea',
        fontSize: '13px',
        fontWeight: '700',
        lineHeight: '1',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center'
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

    if (toolbar) {
      insertIntoToolbar(toolbar, bar);
    } else {
      document.body.appendChild(bar);
    }
  }

  const timer = setInterval(mountBar, 600);
  mountBar();

  return () => {
    clearInterval(timer);
    document.getElementById(BAR_ID)?.remove();
  };
}
