/**
 * Local checks only: a stand-in for the mailing-list Google Sheet. It runs the real
 * receiver (scripts/google-apps-script/MailingList.gs) against an in-memory sheet and
 * prints every row it appends, so a sign-up can be followed from the form to the
 * Source column without writing to the live sheet. See docs/production.md.
 *
 *   node scripts/local/fake-sheet-webhook.mjs          # listens on 127.0.0.1:4010
 *
 * Then run the site with:
 *   GOOGLE_SHEETS_WEBHOOK_URL=http://127.0.0.1:4010 GOOGLE_SHEETS_WEBHOOK_SECRET=CHANGE_ME
 */
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const PORT = Number(process.env.PORT || 4010)
const script = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../google-apps-script/MailingList.gs',
)

const rows = [['Timestamp', 'Name', 'Email', 'Location', 'Phone', 'Source']]
const sheet = {
  getLastColumn: () => rows[0].length,
  getRange: (row, column, _rowCount, columnCount) => ({
    getValues: () => [rows[row - 1].slice(column - 1, column - 1 + columnCount)],
    setValue: (value) => {
      rows[row - 1][column - 1] = value
    },
  }),
  appendRow: (row) => {
    rows.push(row)
    console.log(JSON.stringify(Object.fromEntries(rows[0].map((header, i) => [header, row[i]]))))
  },
}

const sandbox = vm.createContext({
  SpreadsheetApp: {
    getActiveSpreadsheet: () => ({ getSheets: () => [sheet], getSheetByName: () => sheet }),
  },
  ContentService: {
    MimeType: { JSON: 'json' },
    createTextOutput: (text) => ({ setMimeType: () => text }),
  },
})
vm.runInContext(fs.readFileSync(script, 'utf8') + '\nglobalThis.doPost = doPost', sandbox)

http
  .createServer((req, res) => {
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => {
      res.setHeader('Content-Type', 'application/json')
      res.end(sandbox.doPost({ postData: { contents: body } }))
    })
  })
  .listen(PORT, '127.0.0.1', () => console.log(`Fake sheet webhook on http://127.0.0.1:${PORT}`))
