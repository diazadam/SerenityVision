
/**
 * SERENITYVISION BACKEND - GCLOUD FUNCTION
 * 
 * Instructions:
 * 1. Create a new Cloud Function in GCP.
 * 2. Runtime: Node.js 20
 * 3. Entry point: 'ingestLead'
 * 4. Env Vars: SPREADSHEET_ID (ID of your Google Sheet)
 * 5. Permissions: Ensure the function's Service Account has Editor access to the Sheet.
 * 
 * package.json dependencies:
 * {
 *   "@google-cloud/firestore": "^7.0.0",
 *   "googleapis": "^128.0.0"
 * }
 */

const { Firestore } = require('@google-cloud/firestore');
const { google } = require('googleapis');

const firestore = new Firestore();

// Initialize Sheets API
const auth = new google.auth.GoogleAuth({
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});
const sheets = google.sheets({ version: 'v4', auth });

exports.ingestLead = async (req, res) => {
  // Enable CORS for your webapp
  res.set('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Allow-Methods', 'POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).send('');
    return;
  }

  try {
    const data = req.body;
    
    // Validate Data
    if (!data.email || !data.name) {
      res.status(400).send('Missing required fields');
      return;
    }

    console.log(`Processing lead: ${data.email}`);

    // 1. Store in Firestore (for robust app data)
    await firestore.collection('leads').add({
      ...data,
      createdAt: Firestore.Timestamp.now(),
    });

    // 2. Append to Google Sheet (for easy viewing)
    const spreadsheetId = process.env.SPREADSHEET_ID;
    if (spreadsheetId) {
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: 'Leads!A:D', // Assumes specific sheet name
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [[
            new Date().toISOString(),
            data.name,
            data.email,
            data.zipCode,
            "Pending Contact" 
          ]],
        },
      });
    }

    res.status(200).json({ success: true, message: 'Lead secured in Kingdom AI Vault' });

  } catch (error) {
    console.error('Error processing lead:', error);
    res.status(500).send('Internal Server Error');
  }
};
