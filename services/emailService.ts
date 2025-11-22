
import { LeadData } from '../types';

// This is where your deployed GCloud Function URL will go
const CLOUD_FUNCTION_URL = process.env.REACT_APP_CLOUD_FUNCTION_URL || 'https://us-central1-your-project-id.cloudfunctions.net/serenityLeadIngest';

/**
 * Handles the submission of lead data.
 * 1. Tries to send to Google Cloud Function (Sheets/Firestore).
 * 2. Falls back to LocalStorage/Console if the backend isn't live yet.
 */
export const submitLeadToCRM = async (data: LeadData): Promise<void> => {
  console.group("📧 [SerenityVision Lead Service]");
  console.log("Initiating secure handshake with Kingdom AI Cloud...");

  const payload = {
    ...data,
    timestamp: new Date().toISOString(),
    source: 'SerenityVision WebApp',
    status: 'NEW'
  };

  try {
    // 1. Attempt to send to Cloud Backend
    // Note: This will fail until you deploy the function provided in 'backend/gcloud-function.js'
    // We use a timeout to ensure the UI doesn't hang if the endpoint is down
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(CLOUD_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      console.log("✅ CLOUD SYNC SUCCESS: Lead stored in Google Sheets & Firestore");
    } else {
      throw new Error("Cloud endpoint unreachable");
    }

  } catch (error) {
    // 2. Fallback Logic (For Demo/Offline Mode)
    console.warn("⚠️ Cloud Sync unavailable. Saving locally for retry.");
    
    // Store in LocalStorage so you don't lose the lead during demo
    const existingLeads = JSON.parse(localStorage.getItem('serenity_leads_backup') || '[]');
    existingLeads.push(payload);
    localStorage.setItem('serenity_leads_backup', JSON.stringify(existingLeads));
    
    console.log("💾 LOCAL BACKUP: Lead saved to browser storage.");
    console.log("Payload:", payload);
  }
  
  console.groupEnd();
};
