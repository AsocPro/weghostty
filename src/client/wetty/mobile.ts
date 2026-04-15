export function mobileKeyboard(): void {
  const termEl = document.getElementById('terminal');
  const target = termEl?.querySelector('canvas') ?? termEl;
  if (!target) return;
  target.setAttribute('contenteditable', 'true');
  target.setAttribute('spellcheck', 'false');
  target.setAttribute('autocorrect', 'false');
  target.setAttribute('autocomplete', 'false');
  target.setAttribute('autocapitalize', 'false');
}
