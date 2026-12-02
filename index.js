(function () {
const BAR_ID = 'lumi-quick-symbol-bar';

function insertText(textarea, text, cursorOffset = 0) {
textarea.focus();
const start = textarea.selectionStart ?? textarea.value.length;
const end = textarea.selectionEnd ?? textarea.value.length;
const nextValue = textarea.value.slice(0, start) + text + textarea.value.slice(end);

const nativeSetter = Object.getOwnPropertyDescriptor(
window.HTMLTextAreaElement.prototype,
'value'
)?.set;

if (nativeSetter) {
nativeSetter.call(textarea, nextValue);
} else {
textarea.value = nextValue;
}

textarea.dispatchEvent(new Event('input', { bubbles: true }));
const newPos = start + text.length + cursorOffset;
textarea.setSelectionRange(newPos, newPos);
}

function createBar(textarea) {
if (document.getElementById(BAR_ID)) return;

const bar = document.createElement('div');
bar.id = BAR_ID;
Object.assign(bar.style, {
display: 'flex',
gap: '6px',
padding: '4px 6px',
marginBottom: '4px',
zIndex: '9999'
});

[
{ label: '', text: '', offset: 0 },
{ label: '', text: '', offset: -1 },
{ label: '"', text: '"', offset: 0 },
{ label: '""', text: '""', offset: -1 }
 ].forEach(({ label, text, offset }) => {
const btn = document.createElement('button');
btn.type = 'button';
btn.textContent = label;
Object.assign(btn.style, {
padding: '4px 12px',
borderRadius: '8px',
border: '1px solid rgba(255,255,255,0.18)',
background: '#262335',
color: '#f4f4f6',
fontSize: '14px',
fontWeight: '600'
});

btn.addEventListener('touchstart', (e) => {
e.preventDefault();
insertText(textarea, text, offset);
}, { passive: false });

btn.addEventListener('mousedown', (e) => {
e.preventDefault();
insertText(textarea, text, offset);
});

bar.appendChild(btn);
});

if (textarea.parentElement) {
textarea.parentElement.insertBefore(bar, textarea);
}
}

setInterval(() => {
const textarea = document.querySelector('textarea');
if (textarea && !document.getElementById(BAR_ID)) {
createBar(textarea);
}
}, 800);
})();