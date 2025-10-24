(() => {
  const codeEl = document.getElementById('code');
  const langEl = document.getElementById('language');
  const resultEl = document.getElementById('result');
  const clearBtn = document.getElementById('clear');
  const sampleBtn = document.getElementById('sample');


  function debounce(fn, ms = 300) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
  }


  function showOk(message = 'No syntax errors detected.') {
    resultEl.innerHTML = `<div class="ok">✔ ${escapeHtml(message)}</div>`;
  }
  function showError(message) {
    const pre = `<pre>${escapeHtml(message)}</pre>`;
    resultEl.innerHTML = `<div class="error">✖ Syntax error</div>${pre}`;
  }


  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // Basic helpers for heuristics
  function countPairs(str, open, close) {
    let o=0,c=0;
    for (const ch of str){ if (ch===open) o++; if (ch===close) c++; }
    return {open:o,close:c};
  }

  // Heuristic Python checks
  function checkPython(code) {
    const lines = code.split('\n');
    // 1) unmatched parentheses, brackets, braces
    const par = countPairs(code, '(', ')');
    const sq = countPairs(code, '[', ']');
    const br = countPairs(code, '{', '}');
    if (par.open !== par.close) return `Unmatched parenthesis: (${par.open} open vs ${par.close} close).`;
    if (sq.open !== sq.close) return `Unmatched square brackets: [${sq.open} open vs ${sq.close} close].`;
    if (br.open !== br.close) return `Unmatched braces: {${br.open} open vs ${br.close} close}.`;

    // 2) inconsistent indentation (mixture of tabs and spaces)
    let hasTabs=false, hasSpaces=false;
    for (const l of lines) {
      if (/^\s+/.test(l)) {
        if (l.includes('\t')) hasTabs = true;
        if (/^ +/.test(l)) hasSpaces = true;
      }
    }
    if (hasTabs && hasSpaces) return 'Inconsistent indentation: mixture of tabs and spaces. Use one or the other.';

    // 3) missing colon after control/def/class
    for (let i=0;i<lines.length;i++){
      const l = lines[i].trim();
      if (/^(def |class |if |elif |else$|for |while |try$|except |with )/.test(l)) {
        if (!l.endsWith(':')) return `Line ${i+1}: Missing ":" at end of block header ("${l}").`;
      }
    }

    // 4) unclosed quotes (simple check)
    const singleQuotes = (code.match(/'/g) || []).length;
    const doubleQuotes = (code.match(/"/g) || []).length;
    if ((singleQuotes % 2) !== 0) return 'Unclosed single quote detected.';
    if ((doubleQuotes % 2) !== 0) return 'Unclosed double quote detected.';

    return null; // no issues detected by heuristics
  }

  // Heuristic Java checks
  function checkJava(code) {
    const lines = code.split('\n').map(l => l.trim());
    // 1) unmatched braces - important for Java blocks
    const br = countPairs(code, '{', '}');
    if (br.open !== br.close) return `Unmatched braces: {${br.open} open vs ${br.close} close}.`;

    // 2) simple semicolon checks for obvious lines
    for (let i=0;i<lines.length;i++){
      const l = lines[i];
      if (l.length===0) continue;
      // skip lines that are block starters or enders or annotations
      const skip = /^(if |for |while |switch |do |class |interface |public |private |protected |static |import |package |\/\/|\/\*|\*|@)/;
      if (!l.endsWith(';') && !l.endsWith('{') && !l.endsWith('}') && !skip.test(l) ) {
        // avoid false positives for method signatures, class headers (they include '(' ) - but semicolon often required elsewhere
        if (!/^\w+.*\(.+\).*/.test(l)) {
          // if line looks like a statement and not a block header, warn
          if (/[=+\-*/]/.test(l) || /return |System\.out|new /.test(l)) {
            return `Line ${i+1}: Possible missing semicolon at end of statement ("${l}").`;
          }
        }
      }
    }

    // 3) unclosed quotes (simple)
    const singleQuotes = (code.match(/'/g) || []).length;
    const doubleQuotes = (code.match(/"/g) || []).length;
    if ((singleQuotes % 2) !== 0) return 'Unclosed single quote detected.';
    if ((doubleQuotes % 2) !== 0) return 'Unclosed double quote detected.';

    return null;
  }

  // Real JS syntax check using Function constructor (safe-ish for syntax-only)
  function checkJavaScript(code) {
    // We attempt to create a function; if code is just an expression it's fine; otherwise wrap in function to allow top-level statements.
    try {
      // Use new Function for syntax checking only. Note: this will not execute user's code here.
      // To avoid accidental execution, don't call the function — constructing it parses the body.
      new Function(code);
      return null;
    } catch (err) {
      // err.message often contains line number and description; report it
      return err.message || String(err);
    }
  }

  // Main validator
  function validate() {
    const code = codeEl.value;
    const lang = langEl.value;

    if (!code.trim()) {
      showOk('No code entered.');
      return;
    }

    if (lang === 'javascript') {
      const err = checkJavaScript(code);
      if (err) showError(err);
      else showOk();
    } else if (lang === 'python') {
      const err = checkPython(code);
      if (err) showError(err);
      else showOk();
    } else if (lang === 'java') {
      const err = checkJava(code);
      if (err) showError(err);
      else showOk();
    } else {
      showError('Unsupported language selected.');
    }
  }

  const debouncedValidate = debounce(validate, 300);

  // Events
  codeEl.addEventListener('input', debouncedValidate);
  langEl.addEventListener('change', debouncedValidate);
  clearBtn.addEventListener('click', () => {
    codeEl.value = '';
    showOk('Cleared.');
    codeEl.focus();
  });
  sampleBtn.addEventListener('click', () => {
    const lang = langEl.value;
    if (lang === 'javascript') {
      codeEl.value = `function greet(name) {
  console.log("Hello, " + name);
}

greet("World");`;
    } else if (lang === 'python') {
      codeEl.value = `def greet(name):
    print("Hello, " + name)

greet("World")`;
    } else {
      codeEl.value = `public class Hello {
  public static void main(String[] args) {
    System.out.println("Hello, World");
  }
}`;
    }
    debouncedValidate();
  });

  // Initialize
  showOk();
})();
