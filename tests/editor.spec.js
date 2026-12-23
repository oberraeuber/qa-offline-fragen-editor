// Browsertests für den QA-Offline-Fragen-Editor. Aufruf: siehe README, Abschnitt „Tests“.
const { test, expect } = require('@playwright/test');
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const URL_ = 'file://' + path.join(ROOT, 'QA-Fragen-Editor.html');

const q = (text, o = {}) => ({ text, type: 2, display_in_order: true, tags: [], answers: [{ text: 'a) ja', is_right: true }, { text: 'b) nein', is_right: false }], ...o });
const A = (...t) => t.map(x => ({ text: x.replace(/^\*/, ''), is_right: x.startsWith('*') }));
const quiz = (name, questions) => JSON.stringify({ name, 'meta:importType': 'quiz', questions });
const put = (page, name, content) => page.setInputFiles('#fileIn', { name, mimeType: 'application/octet-stream', buffer: Buffer.isBuffer(content) ? content : Buffer.from(content) });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const items = page => page.evaluate(() => S.items);
const issuesOf = page => page.evaluate(() => S.items.map(issues));
const texts = page => page.evaluate(() => S.items.map(x => x.text));

let requests, errors;
test.beforeEach(async ({ page }) => {
  requests = []; errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/^https?:/, r => { requests.push(r.request().url()); r.abort(); });
  await page.goto(URL_);
});
test.afterEach(() => { expect(errors).toEqual([]); });
async function open(page, name, content) { await put(page, name, content); await expect(page.locator('#toast')).toContainText(/geladen|importiert/); }
async function editMode(page) { await page.locator('[data-mode="edit"]').click(); }
async function save(page, sel = '#saveBtn') { const [d] = await Promise.all([page.waitForEvent('download'), page.click(sel)]); return { name: d.suggestedFilename(), data: fs.readFileSync(await d.path()) }; }

test.describe('Laden und Speichern', () => {
  test('lädt beim Start nichts aus dem Internet', async ({ page }) => {
    await page.waitForTimeout(300); expect(requests).toEqual([]);
  });
  test('JSON bleibt beim Speichern inhaltlich erhalten', async ({ page }) => {
    const src = fs.readFileSync(path.join(ROOT, 'beispiele/qa-quiz-beispiel.json'), 'utf8');
    await open(page, 'qa-quiz-beispiel.json', src);
    const f = await save(page);
    expect(f.name).toBe('qa-quiz-beispiel.json'); expect(JSON.parse(f.data)).toEqual(JSON.parse(src));
  });
  test('Karteikarten bleiben beim Speichern erhalten', async ({ page }) => {
    const src = fs.readFileSync(path.join(ROOT, 'beispiele/qa-flash-card-stack-beispiel.json'), 'utf8');
    await open(page, 'k.json', src); expect(JSON.parse((await save(page)).data)).toEqual(JSON.parse(src));
  });
  test('Umlaute in CSV: UTF-8, Windows-1252, UTF-16', async ({ page }) => {
    const csv = 'Text;Type;Answer1;answerResult1;Answer2;answerResult2;Tags\r\nWer führt aus?;Single Choice;Rückpass;correct;Größe;incorrect;Kick:Übung\r\n';
    for (const buf of [Buffer.from(csv), Buffer.from(csv, 'latin1'), Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(csv, 'utf16le')])]) {
      await page.reload(); await page.evaluate(() => { localStorage.clear(); }); await page.reload();
      await open(page, 'x.csv', buf);
      const [it] = await items(page);
      expect(it.text).toBe('Wer führt aus?'); expect(it.answers.map(a => a.text)).toEqual(['Rückpass', 'Größe']); expect(it.tags.map(t => t.name)).toEqual(['Kick', 'Übung']);
    }
  });
  test('kaputte Datei lässt die geöffnete unberührt', async ({ page }) => {
    await open(page, 'a.json', quiz('A', [q('A1')])); await put(page, 'b.json', '{kaputt');
    await expect(page.locator('.banner.err')).toContainText('kein gültiges JSON'); expect(await texts(page)).toEqual(['A1']);
  });
  test('präparierte Bildadresse führt keinen Code aus', async ({ page }) => {
    const url = "https://example.invalid/a.png'+(window.__pwn=1)+'";
    await open(page, 'x.json', quiz('x', [q('t', { media: { id: 1, uuid: 'u', file_ext: 'png', url } })]));
    await expect(page.locator('.qmedia')).toContainText('Bild konnte nicht geladen werden');
    expect(await page.evaluate(() => window.__pwn)).toBeUndefined();
  });
  test('Skripte im Markdown werden entfernt', async ({ page }) => {
    await open(page, 'x.json', quiz('x', [q('<img src=x onerror="window.__pwn=1"><script>window.__pwn=1</script><style>body{display:none}</style>Hallo')]));
    await page.waitForTimeout(200); expect(await page.evaluate(() => window.__pwn)).toBeUndefined(); await expect(page.locator('.stem')).toBeVisible(); await expect(page.locator('.stem')).toContainText('Hallo');
  });
});

test.describe('Entwurf', () => {
  test('nicht beachteter Entwurf überlebt das Arbeiten an einer anderen Datei', async ({ page }) => {
    await open(page, 'A.json', quiz('A', [q('A1')])); await editMode(page); await page.fill('#fText', 'A1 wichtig'); await page.waitForTimeout(750);
    await page.reload(); await expect(page.locator('#banners')).toContainText('„A“');
    await open(page, 'B.json', quiz('B', [q('B1')])); await editMode(page); await page.fill('#fText', 'B1 neu'); await page.waitForTimeout(750);
    await page.reload(); await expect(page.locator('#banners')).toContainText('„A“'); await expect(page.locator('#banners')).toContainText('„B“');
    await page.locator('.banner', { hasText: '„A“' }).getByRole('button', { name: 'Wiederherstellen' }).click(); expect(await texts(page)).toEqual(['A1 wichtig']);
  });
  test('Entwurf der Vorversion wird angeboten', async ({ page }) => {
    await page.evaluate(d => localStorage.setItem('qa-editor-draft-v1', d), JSON.stringify({ doc: JSON.parse(quiz('Alt', [q('X')])), file: 'alt.json', at: '2026-12-20T10:00:00Z' }));
    await page.reload(); await page.getByRole('button', { name: 'Wiederherstellen' }).click(); expect(await texts(page)).toEqual(['X']);
  });
  test('importierte Tabelle ist sofort gesichert, Speichern räumt auf', async ({ page }) => {
    await open(page, 't.csv', 'Text;Type;Answer1;answerResult1;Answer2;answerResult2\nF;Single Choice;A;correct;B;incorrect\n');
    expect(await page.evaluate(() => listDrafts().length)).toBe(1);
    await editMode(page); await page.fill('#fText', 'neu'); await save(page); await page.waitForTimeout(750); expect(await page.evaluate(() => listDrafts().length)).toBe(0);
  });
  test('Entwurf behält eine geänderte Reihenfolge', async ({ page }) => {
    await open(page, 'A.json', quiz('A', [q('1', { position: 1 }), q('2', { position: 2 }), q('3', { position: 3 })]));
    await page.click('#downBtn'); await page.waitForTimeout(750); await page.reload(); await page.getByRole('button', { name: 'Wiederherstellen' }).click();
    expect(await texts(page)).toEqual(['2', '1', '3']);
  });
});

test.describe('Warnhinweise und Bearbeiten', () => {
  test('Hinweise je Fragetyp', async ({ page }) => {
    await open(page, 'a.json', quiz('A', [
      q('zwei', { answers: A('*ja', '*nein') }), q('Umfrage', { is_poll_question: true, answers: A('ja', 'nein') }), q('frei', { type: 3, answers: [] }),
      q('MC', { type: 0, answers: A('*ja', '*nein') }), q('keine', { answers: A('ja', 'nein') }),
      q('verdreht', { answers: A('*b) x', 'a) y') }), q('misch', { display_in_order: false }), q('Lücke', { answers: A('*a) x', 'y') })]));
    expect(await issuesOf(page)).toEqual([['mehrere richtige bei Single Choice'], [], [], [], ['keine richtige'], ['Buchstaben nicht fortlaufend'], ['Buchstaben trotz Mischen'], ['Buchstaben unvollständig']]);
  });
  test('Single Choice erlaubt nur eine richtige Antwort', async ({ page }) => {
    await open(page, 'a.json', quiz('A', [q('1')])); await editMode(page); await page.check('[data-ar="1"]');
    expect((await items(page))[0].answers.map(a => a.is_right)).toEqual([false, true]); await expect(page.locator('[data-ar="0"]')).not.toBeChecked();
  });
  test('Wechsel auf Wahr/Falsch setzt num_answers', async ({ page }) => {
    await open(page, 'a.json', quiz('A', [q('1', { num_answers: 3, answers: A('*a', 'b', 'c') })])); await editMode(page); await page.selectOption('#fType', '1');
    const o = JSON.parse((await save(page)).data).questions[0]; expect([o.type, o.num_answers, o.answers.length]).toEqual([1, 2, 0]);
  });
  test('Quelle und Weblink bei Karten sichtbar und änderbar', async ({ page }) => {
    await open(page, 'k.csv', 'Text;Answer;Explanation;Weblink;Source;Tags\nVorn;Hinten;;https://w.example/x;Regel 9;X\n');
    await expect(page.locator('#main')).toContainText('Regel 9'); await expect(page.locator('#main a[href="https://w.example/x"]')).toBeVisible();
    await editMode(page); await expect(page.locator('#fSrc')).toHaveValue('Regel 9'); await page.fill('#fLink', ''); const [c] = await items(page); expect('weblink' in c || 'has_weblink' in c).toBe(false);
  });
  test('Antwort verschieben nummeriert Buchstaben neu, außer etwas verweist darauf', async ({ page }) => {
    await open(page, 'a.json', quiz('A', [q('1'), q('2', { answers: A('a) x', 'b) y', '*c) a und b sind richtig') })])); await editMode(page);
    await page.click('[data-au="1"]'); expect((await items(page))[0].answers).toEqual([{ text: 'a) nein', is_right: false }, { text: 'b) ja', is_right: true }]);
    await page.click('#nextBtn'); await page.click('[data-au="1"]'); expect((await items(page))[1].answers.map(a => a.text)).toEqual(['b) y', 'a) x', 'c) a und b sind richtig']);
    await expect(page.locator('#toast')).toContainText('nicht angepasst');
  });
  test('Pfeiltaste an der Trennlinie blättert nicht', async ({ page }) => {
    await page.focus('#splitter'); await page.keyboard.press('ArrowRight'); expect(await page.evaluate(() => S.sel)).toBe(0);
  });
});

test.describe('Rückgängig', () => {
  test('Löschen, Sammel-Tagging, Verschieben und Tippen', async ({ page }) => {
    await open(page, 'a.json', quiz('A', [q('1'), q('2'), q('3')])); const before = await items(page);
    await page.click('#delBtn'); await page.click('#delYes'); expect(await texts(page)).toEqual(['2', '3']);
    await page.click('#undoBtn'); expect(await items(page)).toEqual(before); await expect(page.locator('#dirtyBadge')).toBeHidden();
    await page.click('#redoBtn'); expect(await texts(page)).toEqual(['2', '3']); await page.keyboard.press('Control+z'); expect(await texts(page)).toEqual(['1', '2', '3']);
    await page.click('#ovBtn'); await page.fill('#bulkTag', 'Neu'); await page.click('#bulkAdd'); expect((await items(page)).every(x => x.tags.length === 1)).toBe(true);
    await page.click('#undoBtn'); expect((await items(page)).every(x => x.tags.length === 0)).toBe(true);
    await editMode(page); await page.locator('#fText').pressSequentially(' abc'); await page.click('#undoBtn'); expect(await texts(page)).toEqual(['1', '2', '3']); await expect(page.locator('#fText')).toHaveValue('1');
    await expect(page.locator('#undoBtn')).toBeDisabled();
  });
  test('nach dem Speichern bleibt der Verlauf, „ungespeichert“ stimmt', async ({ page }) => {
    await open(page, 'a.json', quiz('A', [q('1'), q('2')])); await page.click('#downBtn'); await save(page); await expect(page.locator('#dirtyBadge')).toBeHidden();
    await page.click('#undoBtn'); expect(await texts(page)).toEqual(['1', '2']); await expect(page.locator('#dirtyBadge')).toBeVisible(); await page.click('#redoBtn'); await expect(page.locator('#dirtyBadge')).toBeHidden();
  });
  test('im Modus Reihenfolge erst Testschritte, dann die Übernahme', async ({ page }) => {
    await open(page, 'a.json', quiz('A', [q('1'), q('2'), q('3')])); await page.keyboard.press('r'); await page.locator('[data-tm="end"][data-ti="0"]').click(); await page.click('#tApply'); expect(await texts(page)).toEqual(['2', '3', '1']);
    await page.keyboard.press('Control+z'); expect(await texts(page)).toEqual(['1', '2', '3']);
  });
});

test.describe('Anhängen und Vergleichen', () => {
  const base = quiz('Basis', [q('Erste Frage zum Kickoff', { id: 1 }), q('Zweite Frage zum Punt', { id: 2 }), q('Dritte Frage zum Fieldgoal', { id: 3 })]);
  test('JSON anhängen überspringt Doppelte und entfernt fremde IDs', async ({ page }) => {
    await open(page, 'basis.json', base);
    await put(page, 'mehr.json', quiz('Mehr', [q('Erste Frage zum Kickoff', { id: 1 }), q('Ganz neu', { id: 77, answers: [{ id: 5, text: 'x', is_right: true }, { id: 6, text: 'y' }] })]));
    await button(page, 'An „Basis“ anhängen').click(); await button(page, 'Nur 1 neue anhängen').click();
    expect(await texts(page)).toEqual(['Erste Frage zum Kickoff', 'Zweite Frage zum Punt', 'Dritte Frage zum Fieldgoal', 'Ganz neu']);
    const n = (await items(page))[3]; expect(n.id).toBeUndefined(); expect(n.answers[0].id).toBeUndefined();
    await page.click('#undoBtn'); expect((await items(page)).length).toBe(3);
  });
  test('Karten lassen sich nicht an ein Quiz anhängen', async ({ page }) => {
    await open(page, 'basis.json', base); await page.setInputFiles('#fileIn2', []);
    await page.evaluate(() => { fileIntent = 'append'; }); await page.setInputFiles('#fileIn2', path.join(ROOT, 'beispiele/qa-flash-card-stack-beispiel.json'));
    await expect(page.locator('.banner.err')).toContainText('gleichen Typ'); expect((await items(page)).length).toBe(3);
  });
  test('Vergleich findet neu, geändert, entfallen', async ({ page }) => {
    await open(page, 'neu.json', quiz('Neu', [q('Zweite Frage zum Punt', { id: 2 }), q('Erste Frage zum Kickoff-Team', { id: 1 }), q('Brandneue Regel', { id: 9 })]));
    await put(page, 'basis.json', base); await button(page, 'Mit „Neu“ vergleichen').click();
    expect(await page.evaluate(() => cmpResult().map(r => r.st))).toEqual(['same', 'chg', 'new', 'del']);
    await expect(page.locator('.rowcard ins')).toHaveText('-Team'); await page.click('#cSwap'); expect(await page.evaluate(() => cmpResult().map(r => r.st))).toEqual(['same', 'chg', 'del', 'new']);
    await page.click('#cPick'); expect(await page.evaluate(() => S.pick.size)).toBe(2); await page.locator('[data-mode="cmp"]').click(); await page.locator('[data-go="1"]').click(); expect(await page.evaluate(() => [S.mode, S.sel])).toEqual(['view', 1]);
  });
  test('Vergleich ordnet ohne ID nach Ähnlichkeit zu', async ({ page }) => {
    await open(page, 'neu.json', quiz('Neu', [q('Wie viele Spieler darf ein Team beim Snap höchstens aufstellen?')]));
    await put(page, 'alt.json', quiz('Alt', [q('Wie viele Spieler darf ein Team beim Snap maximal aufstellen?')])); await button(page, 'Mit „Neu“ vergleichen').click();
    await expect(page.locator('.rowcard')).toContainText('nach Ähnlichkeit zugeordnet'); await expect(page.locator('.rowcard del')).toHaveText('maximal');
  });
});

test.describe('Antwort-Buchstaben', () => {
  const menu = async (page, name) => { await page.click('#more > summary'); await page.locator('.menulist').getByRole('button', { name }).click(); };
  test('Erkennung der Buchstaben', async ({ page }) => {
    const r = await page.evaluate(() => ['a) 10', 'B) x', '(c) y', '**a)** z', '**a) ganz fett**', 'a) **fett** n', 'a)10', 'a. zehn', 'a.zehn', 'a)', 'Ball', '10 a) x'].map(t => labelOf(t)?.rest ?? null));
    expect(r).toEqual(['10', 'x', 'y', 'z', '**ganz fett**', '**fett** n', '10', 'zehn', null, null, null, null]);
  });
  test('Kombinationen werden erkannt, Football-Begriffe nicht', async ({ page }) => {
    const run = list => page.evaluate(l => l.map(t => comboOf({ type: 2, answers: [{ text: 'a) x' }, { text: 'b) y' }, { text: 'c) z' }, { text: 'd) ' + t }] }).length), list);
    const yes = ['a und b sind richtig', 'Antwort a und c', 'a) und b)', 'a + c', 'a, b und c', 'nur a oder b', 'Antworten A und B', 'Alle genannten', 'Alle Antworten sind richtig', 'alle oben genannten', 'Keine der genannten Antworten', 'keine davon', 'Beide Antworten sind richtig', 'Beides ist richtig', 'Sowohl a als auch Antwort b', 'a/b', 'Alle sind richtig', '**a** und **c**'];
    const no = ['Team A und Team B', 'Team A und B', 'A und B wiederholen den Down', 'B-3 oder A-30', 'Foul von A12 und B34', '1st & 10 @ A-25', 'Keine', 'Keine Strafe', 'Alle Spieler von Team A', 'Beide Teams', '10 Yards und Verlust des Downs', 'Regel 5 a', 'Das Spiel geht weiter'];
    expect((await run(yes)).map((n, i) => n ? null : yes[i]).filter(Boolean)).toEqual([]);
    expect((await run(no)).map((n, i) => n ? no[i] : null).filter(Boolean)).toEqual([]);
  });
  test('entfernt bei allen, warnt bei Kombinationen und lässt sie aus', async ({ page }) => {
    await open(page, 'a.json', quiz('A', [q('normal'), q('kombi', { answers: A('a) x', 'b) y', '*c) a und b sind richtig') }), q('erl', { explanation: 'Antwort b ist falsch, weil …' }), q('ohne', { answers: A('*x', 'y') }), q('wf', { type: 1, is_right: true, answers: [] })]));
    await menu(page, 'Antwort-Buchstaben'); await expect(page.locator('.rowcard.flag')).toHaveCount(2);
    await expect(page.locator('.rowcard.flag').first()).toContainText('Antwort c verweist auf andere Antworten („a und b“) und ist die Lösung'); await expect(page.locator('.rowcard.flag').nth(1)).toContainText('Die Erläuterung nennt „Antwort b“');
    await expect(page.locator('#ltGo')).toHaveText('Bei 1 Frage entfernen'); await page.click('#ltGo');
    let r = await items(page); expect(r[0].answers.map(a => a.text)).toEqual(['ja', 'nein']); expect(r[0].display_in_order).toBe(false); expect(r[1].answers[0].text).toBe('a) x'); expect(r[1].display_in_order).toBe(true); expect(r[3].display_in_order).toBe(true);
    await page.check('[data-lt="1"]'); await page.check('#ltRest'); await page.click('#ltGo'); r = await items(page);
    expect(r[1].answers.map(a => a.text)).toEqual(['x', 'y', 'a und b sind richtig']); expect(r[1].display_in_order).toBe(true); expect(r[3].display_in_order).toBe(false); expect((await issuesOf(page))[1]).toEqual(['Verweis auf fehlende Buchstaben']);
    await page.click('#undoBtn'); await page.click('#undoBtn'); expect((await items(page))[0].answers[0].text).toBe('a) ja');
  });
});

test.describe('Üben', () => {
  const set = quiz('A', [q('1', { tags: [{ name: 'Kick' }] }), q('2', { tags: [{ name: 'Pass' }] }), q('3', { tags: [{ name: 'Kick' }] })]);
  test('Blättern folgt dem Tag-Filter', async ({ page }) => {
    await open(page, 'a.json', set); await page.selectOption('#tagSel', 'Kick'); await page.locator('body').press('ArrowRight'); await expect(page.locator('.stem')).toHaveText('3'); await expect(page.locator('.pos')).toContainText('Treffer 2 von 2'); await expect(page.locator('#nextBtn')).toBeDisabled();
  });
  test('Ergebnis am Ende und nur falsche wiederholen', async ({ page }) => {
    await open(page, 'a.json', set); await page.keyboard.press('q'); for (const k of ['1', 'Enter', '2', 'Enter', '1']) await page.keyboard.press(k);
    await expect(page.locator('.score')).toContainText('2 / 3'); await page.click('#qResult'); await expect(page.locator('.bignum')).toHaveText('2 / 3');
    await page.click('#rWrong'); await expect(page.locator('.stem')).toHaveText('2'); await expect(page.locator('.score')).toContainText('0 / 0'); await page.keyboard.press('1'); await page.keyboard.press('Enter'); await expect(page.locator('.bignum')).toHaveText('1 / 1');
  });
  test('Mischen zeigt jede Frage genau einmal', async ({ page }) => {
    await open(page, 'a.json', quiz('A', [...Array(12)].map((_, i) => q('F' + i)))); await page.keyboard.press('q'); await page.check('#shufBox'); const seen = [];
    for (let i = 0; i < 12; i++) { seen.push(await page.locator('.stem').innerText()); await page.keyboard.press('ArrowRight'); }
    expect(new Set(seen).size).toBe(12); expect(seen).not.toEqual([...Array(12)].map((_, i) => 'F' + i));
  });
  test('gemischte Antworten werden richtig gewertet', async ({ page }) => {
    await open(page, 'a.json', quiz('A', [q('1', { display_in_order: false, answers: A('*w', 'x', 'y', 'z') })])); await page.evaluate(() => { quizState(S.items[0]).perm = [3, 2, 1, 0]; }); await page.keyboard.press('q');
    await expect(page.locator('.ans').first()).toContainText('z'); await page.keyboard.press('4'); await expect(page.locator('.feedback')).toContainText('Richtig');
  });
});

test.describe('Export und Druck', () => {
  const src = quiz('Tab', [q('**Fett** "Zitat"; mit\nUmbruch', { answers: A('*6.1', '1.2', '=1+1'), explanation: 'Weil <so> & so', source: '6.1.1', tags: [{ name: 'Kick' }, { name: 'Übung' }] }), q('Mehrere', { type: 0, answers: A('*x', '*y', 'z') }), q('Stimmt', { type: 1, is_right: false, answers: [] }), q('Bild', { answers: A('*x', 'y'), media: { id: 4, uuid: 'u-1', file_ext: 'png', url: 'https://example.invalid/b.png' }, weblink: 'https://w.example' })]);
  for (const fmt of ['csv', 'xlsx']) test(`${fmt} lässt sich verlustfrei wieder einlesen`, async ({ page }) => {
    await open(page, 'tab.json', src); const pick = l => l.map(({ text, type, answers, explanation, source, tags, is_right, media, weblink }) => ({ text, type, answers, explanation, source, tags, is_right, media, weblink })); const a = pick(await items(page));
    await page.click('#more > summary'); const f = await save(page, `[data-more="${fmt}"]`); expect(f.name).toBe('tab.' + fmt);
    if (process.env.EXPORT_DIR) fs.writeFileSync(path.join(process.env.EXPORT_DIR, f.name), f.data);
    await put(page, f.name, f.data); await button(page, 'Öffnen').click(); await expect(page.locator('#toast')).toContainText('importiert'); expect(pick(await items(page))).toEqual(a);
  });
  const printMode = async (page, out) => { if (!await page.locator('#prGo').count()) { await page.click('#more > summary'); await page.click('[data-more="print"]'); } if (out) await page.click(`[data-out="${out}"]`); };
  test('Fragebogen und Musterlösung ohne Quellen und Erläuterungen, Fragebogen ohne Lösung', async ({ page }) => {
    const x = { explanation: 'GEHEIM-Erl', source: 'GEHEIM-Quelle', weblink: 'https://geheim.example', tags: [{ name: 'GEHEIM-Tag' }] };
    await open(page, 'a.json', quiz('Vortest', [q('Erste', { ...x, media: { id: 1, uuid: 'u', file_ext: 'png', url: 'https://example.invalid/b.png' } }), q('Zweite', { ...x, type: 0, answers: A('*x', 'y', '*z') }), q('Dritte', { ...x, type: 1, is_right: true, answers: [] })]));
    await printMode(page); const paper = page.locator('.paper');
    await expect(page.locator('.pq')).toHaveCount(3); await expect(page.locator('.pq .qmedia')).toHaveCount(1); await expect(paper).not.toContainText(/geheim-/i); await expect(paper).not.toContainText('Musterlösung'); await expect(page.locator('.sol')).toHaveCount(0); await expect(page.locator('.pkey')).toHaveCount(0);
    await printMode(page, 'master'); await expect(paper).toContainText('Musterlösung'); await expect(paper).not.toContainText(/geheim-/i); await expect(page.locator('.pq .qmedia')).toHaveCount(1);
    expect((await page.locator('.sol').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim())).toEqual(['a) ja', 'a) x', 'c) z', 'Richtig']);
    await printMode(page, 'table'); await expect(page.locator('.pkey tbody')).toHaveText('1a2a, c3richtig'); await expect(paper).not.toContainText(/geheim-/i); await page.check('[data-pr="expl"]'); await expect(paper).toContainText('GEHEIM-Erl');
    await page.emulateMedia({ media: 'print' }); await expect(page.locator('header.bar')).toBeHidden(); await expect(page.locator('#prGo')).toBeHidden(); await expect(paper).toBeVisible();
  });
  test('gemischte Antworten: alle Ausdrucke passen zusammen', async ({ page }) => {
    await open(page, 'a.json', quiz('V', [...Array(8)].map((_, i) => q('F' + i, { display_in_order: false, answers: A('*R', 'x', 'y', 'z') })))); await printMode(page); await page.check('[data-pr="mix"]');
    const order = () => page.locator('.pans').allInnerTexts(); const quizOrder = await order(); await printMode(page, 'master'); expect(await order()).toEqual(quizOrder);
    const letters = (await page.locator('.sol').allInnerTexts()).map(t => t.trim()[0]); expect(await page.locator('.sol .md').allInnerTexts()).toEqual(Array(8).fill('R')); await printMode(page, 'table'); expect(await page.locator('.pkey tbody strong').allInnerTexts()).toEqual(letters);
  });
});
