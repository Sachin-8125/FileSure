# FileSure CIN & LLPIN checker

A responsive, browser-based tool for decoding Indian corporate identifiers. Paste a mixed list, review format errors and decoded fields, then export the results as CSV.

## Run locally

Install Node.js 20 or later, then run:

```sh
npm start
```

Open http://127.0.0.1:5173. No dependency installation is required.

```sh
npm test
```

## How it works

- `src/checker.js` contains the framework-independent validation and decoding rules.
- `src/main.js` connects the form, results, filters and CSV download to the checker.
- `build.mjs` combines the source files into `assets/app.js` for static hosting and local file previews. Run `npm run build` after editing the source and commit the generated file.
- `index.html` and `styles.css` provide the responsive interface.
- `tests/checker.test.js` exercises valid, invalid, historical, mixed and large inputs.
- `server.mjs` serves the files for local development.

The browser processes the pasted identifiers locally. Results are rendered in groups of 50, while CSV export includes the entire checked batch. Blank lines are ignored, duplicates are preserved and lowercase ASCII letters are normalised to uppercase.

## Validation scope

A CIN is split into listing status (1), industry code (5), state (2), incorporation year (4), company type (3) and registration number (6). The checker verifies the field shapes, known state and type codes, and a nonzero year no later than the current year. Historical state aliases are accepted.

An LLPIN uses three letters, a hyphen and four digits. Its state, incorporation year and listing status cannot be decoded from the identifier, so those fields are shown as not encoded.

A valid format does not establish that an identifier exists in MCA records. The industry code and registration number are checked for shape only. The type dictionary covers the codes documented in the references below and common OPC identifiers. A registry lookup would be needed to verify current legal status or handle unrecognised historical codes.

## Research

- [MCA metadata](https://www.mcacdm.nic.in/docs/metadata.pdf) describes the six CIN components.
- [FIU-IND FINGate reporting manual, page 70](https://www.fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf#page=70) lists ownership codes and the CIN format.
- [MCA Form 3 LLP filing guidance](https://www.mca.gov.in/content/dam/mca/pdf/Revised-Filing-Steps-and-FAQs-of-Form-3-LLP-20230607.pdf) includes an LLPIN example.
- [Maharashtra Balbharati textbook](https://ebooks.ebalbharati.in/pdfs/1103020417.pdf#page=52) explains the CIN components and OPC example.

## Publish

This is a static site. On GitHub Pages, select the repository's main branch and root folder under Settings → Pages. The entry point is `index.html`. Any static host can serve the repository root without a build step when the generated asset is committed.

## Submission materials

The `ai-chats` folder is reserved for verbatim chat exports. The applicant should record the requested screen-and-camera walkthrough in their own words and include its accessible link in the submission.